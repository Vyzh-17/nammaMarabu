import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch } from '../../lib/api';
import { Badge, Card } from '../../components/ui/Primitives';

const STEPS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    apiFetch(`/api/orders/${id}`).then((d) => setOrder(d.order)).catch(() => {});
  }, [id]);

  if (!order) return <div className="h-48 animate-pulse rounded-2xl bg-sand" />;

  const addr = order.shipping_address || {};
  const stepIdx = STEPS.indexOf(order.order_status);

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold text-stone-900">
            Order #{order.order_number}
          </h2>
          <p className="text-xs text-stone-500">Placed on {new Date(order.created_at).toLocaleString()}</p>
        </div>
        <div className="flex gap-2">
          <Badge variant={order.payment_status === 'paid' ? 'success' : 'warning'}>
            Payment: {order.payment_status}
          </Badge>
          <Badge variant="info">{order.order_status}</Badge>
        </div>
      </div>

      {order.order_status !== 'cancelled' && (
        <Card className="p-5">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-stone-500">
            Order Progress
          </p>
          <div className="grid grid-cols-5 gap-1 sm:gap-2">
            {STEPS.map((st, idx) => (
              <div key={st} className="min-w-0 text-center">
                <div
                  className={`mx-auto h-2.5 rounded-full ${
                    idx <= stepIdx ? 'bg-terracotta' : 'bg-stone-200'
                  }`}
                />
                <span className="mt-1 block truncate text-[9px] font-semibold capitalize text-stone-700 sm:text-[11px]">
                  {st}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card className="p-5 space-y-3">
        <h3 className="font-serif text-lg font-bold text-stone-900">Items &amp; Artisan Info</h3>
        {(order.order_items || []).map((item) => (
          <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3 text-xs">
            <div>
              <Link to={`/products/${item.product_id}`} className="font-bold text-stone-900 hover:text-terracotta">
                {item.product_name}
              </Link>
              <p className="text-stone-500">
                Artisan: {item.artisan_profiles?.profiles?.full_name} · Qty: {item.quantity}
              </p>
              {item.tracking_note && <p className="text-indigoCraft">Tracking: {item.tracking_note}</p>}
            </div>
            <div className="text-right">
              <p className="font-bold text-stone-900">
                ₹{Number(item.unit_price * item.quantity).toLocaleString('en-IN')}
              </p>
              <Badge variant="default">{item.item_status}</Badge>
            </div>
          </div>
        ))}
        <div className="flex justify-between pt-2 text-sm font-bold text-stone-900">
          <span>Total Paid (incl. ₹{order.shipping_charge} shipping)</span>
          <span>₹{Number(order.total_amount).toLocaleString('en-IN')}</span>
        </div>
      </Card>

      <Card className="p-5 text-xs text-stone-600">
        <h3 className="font-serif text-base font-bold text-stone-900">Delivery Address</h3>
        <p className="mt-1 font-semibold text-stone-800">{addr.recipient_name} · {addr.phone}</p>
        <p>{addr.address_line1}, {addr.city}, {addr.state} - {addr.pincode}</p>
      </Card>
    </div>
  );
}
