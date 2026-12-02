import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { DEFAULT_PRODUCT_IMAGE } from '../../lib/assets';
import { Button, Card } from '../../components/ui/Primitives';

export default function CartPage() {
  const { cart, setCart, notify } = useApp();
  const navigate = useNavigate();

  const updateQty = async (itemId, quantity) => {
    try {
      const updated = await apiFetch(`/api/cart/items/${itemId}`, {
        method: 'PATCH',
        body: JSON.stringify({ quantity }),
      });
      setCart(updated);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const removeItem = async (itemId) => {
    try {
      const updated = await apiFetch(`/api/cart/items/${itemId}`, { method: 'DELETE' });
      setCart(updated);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const items = cart?.items || [];

  return (
    <div className="space-y-6">
      <h2 className="font-serif text-2xl font-bold text-stone-900">Shopping Cart</h2>

      {items.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="text-sm text-stone-500">Your cart is currently empty.</p>
          <Link
            to="/marketplace"
            className="mt-4 inline-block rounded-xl bg-terracotta px-5 py-2.5 text-xs font-semibold text-white"
          >
            Browse Handmade Crafts
          </Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-8">
            {items.map((item) => {
              const p = item.products || {};
              const img =
                p.product_images?.find((i) => i.is_primary)?.image_url ||
                p.product_images?.[0]?.image_url ||
                DEFAULT_PRODUCT_IMAGE;
              return (
                <Card key={item.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                  <div className="flex items-center gap-3.5 sm:gap-4">
                    <img src={img} alt={p.translated_name} className="h-16 w-16 shrink-0 rounded-xl object-cover sm:h-20 sm:w-20" />
                    <div className="min-w-0">
                      <Link to={`/products/${p.id}`} className="font-serif text-base font-bold text-stone-900 hover:text-terracotta">
                        {p.translated_name}
                      </Link>
                      <p className="text-xs text-stone-500">
                        By {p.artisan_profiles?.profiles?.full_name || 'Artisan'} · Stock: {p.stock_quantity}
                      </p>
                      <p className="mt-1 text-sm font-bold text-terracotta">
                        ₹{Number(p.price || 0).toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-stone-100 pt-3 sm:border-0 sm:pt-0">
                    <div className="flex items-center rounded-xl border border-stone-300">
                      <button
                        type="button"
                        onClick={() => item.quantity > 1 && updateQty(item.id, item.quantity - 1)}
                        className="min-h-[38px] px-3 py-1.5 text-sm font-bold"
                      >
                        -
                      </button>
                      <span className="px-3 text-xs font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, item.quantity + 1)}
                        className="min-h-[38px] px-3 py-1.5 text-sm font-bold"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-xl px-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="sm:hidden">Remove</span>
                    </button>
                  </div>
                </Card>
              );
            })}
          </div>

          <Card className="h-fit p-6 space-y-4 lg:col-span-4">
            <h3 className="font-serif text-lg font-bold text-stone-900">Order Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span>₹{Number(cart.subtotal || 0).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Shipping</span>
                <span>
                  {cart.shippingCharge === 0 ? 'Free' : `₹${cart.shippingCharge}`}
                </span>
              </div>
              <div className="flex justify-between border-t border-stone-200 pt-2 text-base font-bold text-stone-900">
                <span>Total Payable</span>
                <span>₹{Number(cart.totalAmount || 0).toLocaleString('en-IN')}</span>
              </div>
            </div>
            <p className="text-[11px] text-stone-400">Free shipping on orders ₹1,500 and above.</p>
            <Button onClick={() => navigate('/checkout')} className="w-full py-3">
              Proceed to Checkout
            </Button>
          </Card>
        </div>
      )}
    </div>
  );
}
