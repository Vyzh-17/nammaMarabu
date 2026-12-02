import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { Badge, Button, Card } from '../../components/ui/Primitives';

export default function MyOrdersPage() {
  const { notify } = useApp();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const data = await apiFetch('/api/orders/mine');
      setOrders(data.orders || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCancel = async (orderId) => {
    if (!window.confirm('Cancel this order?')) return;
    try {
      await apiFetch(`/api/orders/${orderId}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ reason: 'Cancelled by customer' }),
      });
      notify('Order cancelled.', 'info');
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div className="space-y-5">
      <h2 className="font-serif text-2xl font-bold text-stone-900">My Orders</h2>
      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-sand" />
      ) : orders.length === 0 ? (
        <Card className="p-10 text-center text-sm text-stone-500">No orders found.</Card>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <Card key={o.id} className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-3">
                <div>
                  <Link to={`/orders/${o.id}`} className="font-serif text-lg font-bold text-stone-900 hover:text-terracotta">
                    Order #{o.order_number}
                  </Link>
                  <p className="text-xs text-stone-500">
                    Placed {new Date(o.created_at).toLocaleString()} · Total: ₹
                    {Number(o.total_amount).toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={o.payment_status === 'paid' ? 'success' : 'warning'}>
                    Payment: {o.payment_status}
                  </Badge>
                  <Badge variant="info">{o.order_status}</Badge>
                </div>
              </div>

              <div className="mt-3 space-y-2">
                {(o.order_items || []).map((item) => (
                  <div key={item.id} className="flex items-center justify-between text-xs">
                    <span className="text-stone-700">
                      {item.product_name} × {item.quantity} (By{' '}
                      {item.artisan_profiles?.profiles?.full_name || 'Artisan'})
                    </span>
                    <span className="font-semibold text-stone-900">
                      ₹{Number(item.unit_price * item.quantity).toLocaleString('en-IN')} · {item.item_status}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-2">
                <Link to={`/orders/${o.id}`} className="text-xs font-semibold text-indigoCraft hover:underline">
                  View Tracking &amp; Details →
                </Link>
                {['pending', 'confirmed'].includes(o.order_status) && (
                  <Button size="sm" variant="outline" onClick={() => handleCancel(o.id)}>
                    Cancel Order
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
