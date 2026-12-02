import React, { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { Badge, Button, Card } from '../../components/ui/Primitives';

export default function ArtisanOrdersPage() {
  const { notify } = useApp();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const data = await apiFetch('/api/artisans/me/orders');
      setItems(data.orderItems || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (orderItemId, itemStatus) => {
    try {
      await apiFetch(`/api/artisans/me/orders/${orderItemId}`, {
        method: 'PATCH',
        body: JSON.stringify({ itemStatus }),
      });
      notify(`Order item marked as ${itemStatus}`, 'success');
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div className="space-y-5">
      <h2 className="font-serif text-2xl font-bold text-stone-900">Orders &amp; Fulfilment</h2>
      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-sand" />
      ) : items.length === 0 ? (
        <Card className="p-10 text-center text-sm text-stone-500">
          No orders containing your products yet.
        </Card>
      ) : (
        <div className="space-y-4">
          {items.map((item) => {
            const addr = item.orders?.shipping_address || {};
            return (
              <Card key={item.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-serif text-lg font-bold text-stone-900">
                        {item.product_name}
                      </h3>
                      <Badge variant={item.item_status === 'delivered' ? 'success' : 'warning'}>
                        {item.item_status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-stone-600">
                      Order #{item.orders?.order_number} · Qty: {item.quantity} · Total: ₹
                      {Number(item.unit_price * item.quantity).toLocaleString('en-IN')} · Payment:{' '}
                      <strong>{item.orders?.payment_status}</strong>
                    </p>
                    <p className="mt-2 text-xs text-stone-500">
                      Deliver to: {addr.recipient_name}, {addr.address_line1}, {addr.city},{' '}
                      {addr.state} - {addr.pincode} ({addr.phone})
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {['confirmed', 'processing', 'shipped', 'delivered'].map((st) => (
                      <Button
                        key={st}
                        size="sm"
                        variant={item.item_status === st ? 'secondary' : 'outline'}
                        disabled={item.item_status === st || item.item_status === 'cancelled'}
                        onClick={() => updateStatus(item.id, st)}
                      >
                        Mark {st}
                      </Button>
                    ))}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
