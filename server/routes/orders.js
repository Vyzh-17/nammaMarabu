const express = require('express');
const { supabaseAdmin } = require('../config/supabase');
const { requireAuth } = require('../middleware/auth');
const {
  isRazorpayConfigured,
  createRazorpayOrder,
  verifyRazorpaySignature,
} = require('../services/razorpayService');

const router = express.Router();

function computeShipping(subtotal) {
  return subtotal >= 1500 ? 0 : 80;
}

// Create Order & Razorpay Order (supports cart checkout or direct Buy Now items)
router.post('/checkout', requireAuth, async (req, res) => {
  try {
    const { addressId, shippingAddress, directItem } = req.body;

    let resolvedAddress = shippingAddress;
    if (addressId) {
      const { data: addr } = await supabaseAdmin
        .from('addresses')
        .select('*')
        .eq('id', addressId)
        .eq('customer_id', req.profile.id)
        .single();
      if (!addr) return res.status(400).json({ error: 'Selected delivery address not found.' });
      resolvedAddress = addr;
    }

    if (!resolvedAddress || !resolvedAddress.recipient_name || !resolvedAddress.address_line1 || !resolvedAddress.pincode) {
      return res.status(400).json({ error: 'Valid delivery address is required.' });
    }

    // Gather items (either direct Buy Now or user's cart)
    let requestedLines = [];
    if (directItem?.productId) {
      requestedLines = [{ productId: directItem.productId, quantity: Math.max(1, Number(directItem.quantity) || 1) }];
    } else {
      const { data: cart } = await supabaseAdmin
        .from('carts')
        .select('id')
        .eq('customer_id', req.profile.id)
        .maybeSingle();

      if (!cart) return res.status(400).json({ error: 'Your cart is empty.' });
      const { data: cartItems } = await supabaseAdmin
        .from('cart_items')
        .select('product_id, quantity')
        .eq('cart_id', cart.id);

      requestedLines = (cartItems || []).map((ci) => ({
        productId: ci.product_id,
        quantity: ci.quantity,
      }));
    }

    if (requestedLines.length === 0) {
      return res.status(400).json({ error: 'No items to checkout.' });
    }

    // Validate live stock & prices from database
    const productIds = requestedLines.map((l) => l.productId);
    const { data: dbProducts, error: pErr } = await supabaseAdmin
      .from('products')
      .select('id, artisan_id, translated_name, price, stock_quantity, is_available, is_published')
      .in('id', productIds);

    if (pErr) return res.status(500).json({ error: pErr.message });

    const prodMap = Object.fromEntries((dbProducts || []).map((p) => [p.id, p]));
    let subtotal = 0;
    const verifiedItems = [];

    for (const line of requestedLines) {
      const p = prodMap[line.productId];
      if (!p || !p.is_published || !p.is_available) {
        return res.status(400).json({ error: 'One or more products are currently unavailable.' });
      }
      if (p.stock_quantity < line.quantity) {
        return res.status(400).json({
          error: `Insufficient stock for "${p.translated_name}". Available: ${p.stock_quantity}.`,
        });
      }
      subtotal += Number(p.price) * line.quantity;
      verifiedItems.push({
        product_id: p.id,
        artisan_id: p.artisan_id,
        product_name: p.translated_name,
        unit_price: Number(p.price),
        quantity: line.quantity,
        item_status: 'pending',
      });
    }

    const shippingCharge = computeShipping(subtotal);
    const totalAmount = subtotal + shippingCharge;
    const orderNumber = `AC-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 899)}`;

    if (!isRazorpayConfigured()) {
      return res.status(503).json({
        error: 'Razorpay keys are not configured on the server (.env RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET).',
      });
    }

    const rzpOrder = await createRazorpayOrder({
      amountInRupees: totalAmount,
      receipt: orderNumber,
      notes: { customerId: req.profile.id, orderNumber },
    });

    const { data: order, error: oErr } = await supabaseAdmin
      .from('orders')
      .insert({
        order_number: orderNumber,
        customer_id: req.profile.id,
        shipping_address: resolvedAddress,
        subtotal,
        shipping_charge: shippingCharge,
        total_amount: totalAmount,
        order_status: 'pending',
        payment_status: 'pending',
      })
      .select('*')
      .single();

    if (oErr) return res.status(400).json({ error: oErr.message });

    await supabaseAdmin.from('order_items').insert(
      verifiedItems.map((vi) => ({ ...vi, order_id: order.id }))
    );

    await supabaseAdmin.from('payments').insert({
      order_id: order.id,
      customer_id: req.profile.id,
      razorpay_order_id: rzpOrder.id,
      amount: totalAmount,
      currency: 'INR',
      status: 'created',
      raw_payload: rzpOrder,
    });

    res.status(201).json({
      order,
      razorpayOrder: rzpOrder,
      razorpayKeyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Checkout failed.' });
  }
});

// Verify Razorpay Payment Signature strictly on backend before marking paid
router.post('/verify-payment', requireAuth, async (req, res) => {
  try {
    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Incomplete payment verification payload.' });
    }

    const { data: order } = await supabaseAdmin
      .from('orders')
      .select('*, order_items(*)')
      .eq('id', orderId)
      .eq('customer_id', req.profile.id)
      .single();

    if (!order) return res.status(404).json({ error: 'Order not found.' });

    const { data: paymentRecord } = await supabaseAdmin
      .from('payments')
      .select('*')
      .eq('order_id', order.id)
      .eq('razorpay_order_id', razorpay_order_id)
      .single();

    if (!paymentRecord) {
      return res.status(400).json({ error: 'Matching Razorpay order record not found.' });
    }

    const valid = verifyRazorpaySignature({
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
    });

    if (!valid) {
      await supabaseAdmin
        .from('payments')
        .update({ status: 'failed' })
        .eq('id', paymentRecord.id);
      await supabaseAdmin
        .from('orders')
        .update({ payment_status: 'failed' })
        .eq('id', order.id);
      return res.status(400).json({ error: 'Razorpay payment signature verification failed.' });
    }

    // Mark payment captured & order confirmed
    await supabaseAdmin
      .from('payments')
      .update({
        razorpay_payment_id,
        razorpay_signature,
        status: 'captured',
      })
      .eq('id', paymentRecord.id);

    const { data: updatedOrder } = await supabaseAdmin
      .from('orders')
      .update({
        payment_status: 'paid',
        order_status: 'confirmed',
      })
      .eq('id', order.id)
      .select('*')
      .single();

    await supabaseAdmin
      .from('order_items')
      .update({ item_status: 'confirmed' })
      .eq('order_id', order.id);

    // Decrement stock for purchased items
    for (const item of order.order_items || []) {
      const { data: prod } = await supabaseAdmin
        .from('products')
        .select('stock_quantity')
        .eq('id', item.product_id)
        .single();
      if (prod) {
        const nextStock = Math.max(0, prod.stock_quantity - item.quantity);
        await supabaseAdmin
          .from('products')
          .update({ stock_quantity: nextStock, is_available: nextStock > 0 })
          .eq('id', item.product_id);
      }
    }

    // Clear customer cart
    const { data: cart } = await supabaseAdmin
      .from('carts')
      .select('id')
      .eq('customer_id', req.profile.id)
      .maybeSingle();
    if (cart) {
      await supabaseAdmin.from('cart_items').delete().eq('cart_id', cart.id);
    }

    res.json({ verified: true, order: updatedOrder });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Customer: My Orders
router.get('/mine', requireAuth, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select(`
        *,
        order_items(
          *,
          products(id, translated_name, product_images(image_url, is_primary)),
          artisan_profiles(id, craft_specialization, profiles(full_name))
        ),
        payments(razorpay_order_id, razorpay_payment_id, status)
      `)
      .eq('customer_id', req.profile.id)
      .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });
    res.json({ orders: data || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Customer: Order detail
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select(`
        *,
        order_items(
          *,
          products(id, translated_name, product_images(image_url, is_primary)),
          artisan_profiles(id, craft_specialization, village, district, state, profiles(full_name))
        ),
        payments(*)
      `)
      .eq('id', req.params.id)
      .single();

    if (error || !data) return res.status(404).json({ error: 'Order not found.' });
    if (data.customer_id !== req.profile.id && req.profile.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized to view this order.' });
    }
    res.json({ order: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Customer: Cancel eligible order (pending or confirmed before shipment)
router.post('/:id/cancel', requireAuth, async (req, res) => {
  try {
    const { reason = 'Cancelled by customer' } = req.body;
    const { data: order } = await supabaseAdmin
      .from('orders')
      .select('*, order_items(*)')
      .eq('id', req.params.id)
      .eq('customer_id', req.profile.id)
      .single();

    if (!order) return res.status(404).json({ error: 'Order not found.' });
    if (!['pending', 'confirmed'].includes(order.order_status)) {
      return res.status(400).json({ error: 'Orders already processing, shipped, or delivered cannot be cancelled.' });
    }

    const { data: updated, error } = await supabaseAdmin
      .from('orders')
      .update({
        order_status: 'cancelled',
        cancellation_reason: reason,
        refund_status: order.payment_status === 'paid' ? 'requested' : 'none',
      })
      .eq('id', order.id)
      .select('*')
      .single();

    if (error) return res.status(400).json({ error: error.message });

    await supabaseAdmin.from('order_items').update({ item_status: 'cancelled' }).eq('order_id', order.id);

    // Restore stock if order had already been paid & decremented
    if (order.payment_status === 'paid') {
      for (const item of order.order_items || []) {
        const { data: prod } = await supabaseAdmin
          .from('products')
          .select('stock_quantity')
          .eq('id', item.product_id)
          .single();
        if (prod) {
          await supabaseAdmin
            .from('products')
            .update({ stock_quantity: prod.stock_quantity + item.quantity, is_available: true })
            .eq('id', item.product_id);
        }
      }
    }

    res.json({ order: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
