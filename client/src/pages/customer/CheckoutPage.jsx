import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { Button, Card, Input } from '../../components/ui/Primitives';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const [searchParams] = useSearchParams();
  const buyNowId = searchParams.get('buyNow');
  const buyNowQty = Number(searchParams.get('qty') || 1);

  const { profile, cart, loadCartAndWishlist, notify } = useApp();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [directProduct, setDirectProduct] = useState(null);
  const [newAddress, setNewAddress] = useState({
    recipient_name: profile?.full_name || '',
    phone: profile?.phone || '',
    address_line1: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    apiFetch('/api/addresses')
      .then((d) => {
        setAddresses(d.addresses || []);
        const def = (d.addresses || []).find((a) => a.is_default) || d.addresses?.[0];
        if (def) setSelectedAddressId(def.id);
      })
      .catch(() => {});

    if (buyNowId) {
      apiFetch(`/api/products/${buyNowId}`)
        .then((d) => setDirectProduct(d.product))
        .catch(() => {});
    }
  }, [buyNowId]);

  const subtotal = directProduct
    ? Number(directProduct.price) * buyNowQty
    : Number(cart?.subtotal || 0);
  const shipping = subtotal >= 1500 ? 0 : subtotal > 0 ? 80 : 0;
  const totalAmount = subtotal + shipping;

  const handlePayNow = async () => {
    setPaying(true);
    try {
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded) {
        throw new Error('Failed to load Razorpay Checkout SDK.');
      }

      const payload = {
        ...(selectedAddressId ? { addressId: selectedAddressId } : { shippingAddress: newAddress }),
        ...(buyNowId ? { directItem: { productId: buyNowId, quantity: buyNowQty } } : {}),
      };

      const data = await apiFetch('/api/orders/checkout', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      const options = {
        key: data.razorpayKeyId,
        amount: data.razorpayOrder.amount,
        currency: data.razorpayOrder.currency,
        name: 'nammaMarabu',
        description: `Order ${data.order.order_number}`,
        order_id: data.razorpayOrder.id,
        prefill: {
          name: profile?.full_name || '',
          email: profile?.email || '',
          contact: profile?.phone || '',
        },
        theme: { color: '#9E3817' },
        handler: async (response) => {
          try {
            await apiFetch('/api/orders/verify-payment', {
              method: 'POST',
              body: JSON.stringify({
                orderId: data.order.id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            await loadCartAndWishlist();
            notify('Payment verified and order confirmed!', 'success');
            navigate(`/orders/${data.order.id}`);
          } catch (err) {
            notify(err.message, 'error');
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        notify(resp.error?.description || 'Payment failed', 'error');
      });
      rzp.open();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="max-w-5xl space-y-6">
      <h2 className="font-serif text-2xl font-bold text-stone-900">Checkout &amp; Secure Payment</h2>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="p-6 space-y-4 lg:col-span-7">
          <h3 className="font-serif text-lg font-bold text-stone-900">1. Delivery Address</h3>

          {addresses.length > 0 && (
            <div className="space-y-2">
              {addresses.map((addr) => (
                <label
                  key={addr.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-xs ${
                    selectedAddressId === addr.id
                      ? 'border-terracotta bg-parchment'
                      : 'border-stone-200'
                  }`}
                >
                  <input
                    type="radio"
                    name="addr"
                    checked={selectedAddressId === addr.id}
                    onChange={() => setSelectedAddressId(addr.id)}
                    className="mt-0.5 accent-terracotta"
                  />
                  <div>
                    <p className="font-bold text-stone-900">
                      {addr.label} · {addr.recipient_name} ({addr.phone})
                    </p>
                    <p className="text-stone-600">
                      {addr.address_line1}, {addr.city}, {addr.state} - {addr.pincode}
                    </p>
                  </div>
                </label>
              ))}
              <button
                type="button"
                onClick={() => setSelectedAddressId('')}
                className="text-xs font-semibold text-terracotta hover:underline"
              >
                + Use a different delivery address
              </button>
            </div>
          )}

          {!selectedAddressId && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input
                label="Recipient Name *"
                value={newAddress.recipient_name}
                onChange={(e) => setNewAddress({ ...newAddress, recipient_name: e.target.value })}
              />
              <Input
                label="Phone *"
                value={newAddress.phone}
                onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
              />
              <div className="sm:col-span-2">
                <Input
                  label="Address Line *"
                  value={newAddress.address_line1}
                  onChange={(e) => setNewAddress({ ...newAddress, address_line1: e.target.value })}
                />
              </div>
              <Input
                label="City *"
                value={newAddress.city}
                onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
              />
              <Input
                label="State *"
                value={newAddress.state}
                onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
              />
              <Input
                label="Pincode *"
                value={newAddress.pincode}
                onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })}
              />
            </div>
          )}
        </Card>

        <Card className="h-fit p-6 space-y-4 lg:col-span-5">
          <h3 className="font-serif text-lg font-bold text-stone-900">2. Order Summary</h3>

          {directProduct ? (
            <div className="flex justify-between text-xs text-stone-700">
              <span>
                {directProduct.translated_name} × {buyNowQty}
              </span>
              <span className="font-semibold">₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
          ) : (
            <div className="space-y-1.5">
              {(cart?.items || []).map((i) => (
                <div key={i.id} className="flex justify-between text-xs text-stone-700">
                  <span className="truncate pr-2">
                    {i.products?.translated_name} × {i.quantity}
                  </span>
                  <span className="shrink-0 font-semibold">
                    ₹{(Number(i.products?.price || 0) * i.quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-1.5 border-t border-stone-200 pt-3 text-sm">
            <div className="flex justify-between text-stone-600">
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Shipping</span>
              <span>{shipping === 0 ? 'Free' : `₹${shipping}`}</span>
            </div>
            <div className="flex justify-between border-t border-stone-200 pt-2 text-base font-bold text-stone-900">
              <span>Total Payable</span>
              <span>₹{totalAmount.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <Button
            onClick={handlePayNow}
            disabled={paying || totalAmount <= 0}
            className="w-full py-3"
          >
            <Lock className="h-4 w-4" />
            <span>{paying ? 'Initializing Razorpay...' : 'Pay Securely with Razorpay'}</span>
          </Button>
          <p className="text-[11px] text-stone-400">
            Payment signatures are verified strictly by the backend before confirming your order.
          </p>
        </Card>
      </div>
    </div>
  );
}
