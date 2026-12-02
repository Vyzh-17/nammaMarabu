import React, { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { Badge, Button, Card } from '../../components/ui/Primitives';

export default function AdminOrdersPage() {
  const { notify } = useApp();
  const [orders, setOrders] = useState([]);

  const load = () => {
    apiFetch('/api/admin/orders').then((d) => setOrders(d.orders || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const updateOrder = async (id, patch) => {
    await apiFetch(`/api/admin/orders/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    notify('Order updated', 'success');
    load();
  };

  return (
    <div className="space-y-5">
      <h2 className="font-serif text-2xl font-bold text-stone-900">Orders &amp; Refund Management</h2>
      <div className="space-y-3">
        {orders.map((o) => (
          <Card key={o.id} className="flex flex-wrap items-center justify-between gap-4 p-4 text-xs">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-base font-bold text-stone-900">{o.order_number}</span>
                <Badge variant={o.payment_status === 'paid' ? 'success' : 'warning'}>
                  Pay: {o.payment_status}
                </Badge>
                <Badge variant="info">Status: {o.order_status}</Badge>
                {o.refund_status && o.refund_status !== 'none' && (
                  <Badge variant="danger">Refund: {o.refund_status}</Badge>
                )}
              </div>
              <p className="mt-1 text-stone-500">
                Customer: {o.profiles?.full_name} ({o.profiles?.email}) · ₹
                {Number(o.total_amount).toLocaleString('en-IN')}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {o.refund_status === 'requested' && (
                <Button
                  size="sm"
                  variant="success"
                  onClick={() => updateOrder(o.id, { refundStatus: 'processed', paymentStatus: 'refunded' })}
                >
                  Process Refund
                </Button>
              )}
              {o.order_status !== 'cancelled' && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => updateOrder(o.id, { orderStatus: 'cancelled' })}
                >
                  Cancel Order
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
