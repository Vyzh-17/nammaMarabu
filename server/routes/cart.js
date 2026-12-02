const express = require('express');
const { supabaseAdmin } = require('../config/supabase');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

function computeShipping(subtotal) {
  if (subtotal === 0) return 0;
  return subtotal >= 1500 ? 0 : 80;
}

async function getOrCreateCart(customerId) {
  const { data: existing } = await supabaseAdmin
    .from('carts')
    .select('id')
    .eq('customer_id', customerId)
    .maybeSingle();
  if (existing) return existing;

  const { data: created, error } = await supabaseAdmin
    .from('carts')
    .insert({ customer_id: customerId })
    .select('id')
    .single();
  if (error) throw new Error(error.message);
  return created;
}

async function fetchFullCart(customerId) {
  const cart = await getOrCreateCart(customerId);
  const { data: items, error } = await supabaseAdmin
    .from('cart_items')
    .select(`
      id, quantity, product_id,
      products(
        id, translated_name, price, stock_quantity, is_available, is_published,
        product_images(image_url, is_primary),
        artisan_profiles(id, verification_status, profiles(full_name))
      )
    `)
    .eq('cart_id', cart.id)
    .order('created_at', { ascending: true });

  if (error) throw new Error(error.message);

  const subtotal = (items || []).reduce(
    (sum, item) => sum + Number(item.products?.price || 0) * Number(item.quantity),
    0
  );
  const shippingCharge = computeShipping(subtotal);

  return {
    cartId: cart.id,
    items: items || [],
    subtotal,
    shippingCharge,
    totalAmount: subtotal + shippingCharge,
  };
}

router.get('/', requireAuth, async (req, res) => {
  try {
    const cart = await fetchFullCart(req.profile.id);
    res.json(cart);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/items', requireAuth, async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const qty = Math.max(1, Number(quantity) || 1);

    const { data: product, error: pErr } = await supabaseAdmin
      .from('products')
      .select('id, stock_quantity, is_available, is_published')
      .eq('id', productId)
      .single();

    if (pErr || !product || !product.is_published || !product.is_available) {
      return res.status(400).json({ error: 'Product is not available for purchase.' });
    }
    if (product.stock_quantity < qty) {
      return res.status(400).json({ error: `Only ${product.stock_quantity} left in stock.` });
    }

    const cart = await getOrCreateCart(req.profile.id);
    const { data: existingItem } = await supabaseAdmin
      .from('cart_items')
      .select('*')
      .eq('cart_id', cart.id)
      .eq('product_id', productId)
      .maybeSingle();

    const newQty = (existingItem?.quantity || 0) + qty;
    if (newQty > product.stock_quantity) {
      return res.status(400).json({ error: `Cannot exceed available stock (${product.stock_quantity}).` });
    }

    if (existingItem) {
      await supabaseAdmin.from('cart_items').update({ quantity: newQty }).eq('id', existingItem.id);
    } else {
      await supabaseAdmin.from('cart_items').insert({
        cart_id: cart.id,
        product_id: productId,
        quantity: qty,
      });
    }

    const updated = await fetchFullCart(req.profile.id);
    res.status(201).json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/items/:itemId', requireAuth, async (req, res) => {
  try {
    const qty = Number(req.body.quantity);
    if (!qty || qty < 1) return res.status(400).json({ error: 'Quantity must be at least 1.' });

    const cart = await getOrCreateCart(req.profile.id);
    const { data: item } = await supabaseAdmin
      .from('cart_items')
      .select('*, products(stock_quantity)')
      .eq('id', req.params.itemId)
      .eq('cart_id', cart.id)
      .single();

    if (!item) return res.status(404).json({ error: 'Cart item not found.' });
    if (qty > (item.products?.stock_quantity || 0)) {
      return res.status(400).json({ error: `Only ${item.products?.stock_quantity} in stock.` });
    }

    await supabaseAdmin.from('cart_items').update({ quantity: qty }).eq('id', item.id);
    res.json(await fetchFullCart(req.profile.id));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/items/:itemId', requireAuth, async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.profile.id);
    await supabaseAdmin.from('cart_items').delete().eq('id', req.params.itemId).eq('cart_id', cart.id);
    res.json(await fetchFullCart(req.profile.id));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
