import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, IndianRupee, Package, ShieldAlert, ShoppingBag, Star } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { Badge, Card } from '../../components/ui/Primitives';

export default function ArtisanDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/artisans/me/dashboard')
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="h-64 animate-pulse rounded-2xl bg-sand" />;
  const stats = data?.stats || {};
  const verification = data?.verification;

  return (
    <div className="space-y-6">
      {/* Verification Status Banner */}
      <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-center gap-3">
          {stats.verificationStatus === 'verified' ? (
            <CheckCircle2 className="h-6 w-6 text-emerald-600" />
          ) : stats.verificationStatus === 'rejected' ? (
            <ShieldAlert className="h-6 w-6 text-rose-600" />
          ) : (
            <Clock className="h-6 w-6 text-amber-800" />
          )}
          <div>
            <p className="text-sm font-bold text-stone-900">
              Verification Status:{' '}
              <span className="uppercase">{stats.verificationStatus || 'pending'}</span>
            </p>
            <p className="text-xs text-stone-500">
              {verification
                ? `${verification.card_scheme} (${verification.card_number_masked})`
                : 'Government artisan credential submitted.'}
              {verification?.admin_notes ? ` · Note: ${verification.admin_notes}` : ''}
            </p>
          </div>
        </div>
        {stats.verificationStatus === 'verified' ? (
          <Link
            to="/products/new"
            className="rounded-xl bg-terracotta px-4 py-2 text-xs font-semibold text-white"
          >
            + Add Multilingual Product
          </Link>
        ) : (
          <Badge variant="warning">Only verified artisans can publish products</Badge>
        )}
      </Card>

      {/* Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: 'Total Products', value: stats.totalProducts || 0, icon: Package },
          { label: 'Active Listings', value: stats.activeListings || 0, icon: CheckCircle2 },
          { label: 'Pending Orders', value: stats.pendingOrders || 0, icon: Clock },
          { label: 'Completed Orders', value: stats.completedOrders || 0, icon: ShoppingBag },
          { label: 'Total Sales', value: `₹${Number(stats.totalSales || 0).toLocaleString('en-IN')}`, icon: IndianRupee },
        ].map(({ label, value, icon: Icon }) => (
          <Card key={label} className="p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
              <span>{label}</span>
              <Icon className="h-4 w-4 text-terracotta" />
            </div>
            <p className="mt-2 font-serif text-2xl font-bold text-stone-900">{value}</p>
          </Card>
        ))}
      </div>

      {/* Recent Orders + Customer Reviews */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="p-5 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <h2 className="font-serif text-lg font-bold text-stone-900">Recent Customer Orders</h2>
            <Link to="/profile?tab=orders" className="text-xs font-semibold text-terracotta hover:underline">
              Manage Orders →
            </Link>
          </div>
          <div className="mt-3 space-y-3">
            {(data?.recentOrders || []).length === 0 ? (
              <p className="text-xs text-stone-500">No customer orders yet.</p>
            ) : (
              data.recentOrders.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-100 bg-parchment p-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-stone-900">{item.product_name}</p>
                    <p className="text-stone-500">
                      Order {item.orders?.order_number} · Qty {item.quantity} · ₹
                      {Number(item.unit_price * item.quantity).toLocaleString('en-IN')}
                    </p>
                  </div>
                  <Badge variant={item.item_status === 'delivered' ? 'success' : 'warning'}>
                    {item.item_status}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="p-5 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <h2 className="font-serif text-lg font-bold text-stone-900">Customer Reviews</h2>
            <span className="flex items-center gap-1 text-xs font-bold text-amber-900">
              <Star className="h-3.5 w-3.5 fill-amber-600 text-amber-800" />
              {Number(stats.averageRating || 0).toFixed(1)}
            </span>
          </div>
          <div className="mt-3 space-y-3">
            {(data?.reviews || []).length === 0 ? (
              <p className="text-xs text-stone-500">No customer reviews yet.</p>
            ) : (
              data.reviews.map((r) => (
                <div key={r.id} className="rounded-xl border border-stone-100 bg-parchment p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-stone-900">{r.profiles?.full_name}</span>
                    <span className="text-amber-800">{'★'.repeat(r.rating)}</span>
                  </div>
                  <p className="mt-1 text-stone-600">{r.comment}</p>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
