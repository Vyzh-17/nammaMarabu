import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, IndianRupee, Package, ShieldCheck, ShoppingBag, Users } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { Badge, Card } from '../../components/ui/Primitives';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    apiFetch('/api/admin/analytics').then(setData).catch(console.error);
  }, []);

  const a = data?.analytics || {};

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Artisans', value: a.totalArtisans || 0, icon: Users },
          { label: 'Verified Artisans', value: a.verifiedArtisans || 0, icon: ShieldCheck },
          { label: 'Pending Verifications', value: a.pendingVerifications || 0, icon: Clock },
          { label: 'Total Customers', value: a.totalCustomers || 0, icon: Users },
          { label: 'Total Products', value: a.totalProducts || 0, icon: Package },
          { label: 'Total Orders', value: a.totalOrders || 0, icon: ShoppingBag },
          { label: 'Total Revenue', value: `₹${Number(a.totalRevenue || 0).toLocaleString('en-IN')}`, icon: IndianRupee },
        ].map(({ label, value, icon: Icon }) => (
          <Card key={label} className="p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
              <span>{label}</span>
              <Icon className="h-4 w-4 text-terracotta" />
            </div>
            <p className="mt-2 font-serif text-2xl font-bold text-stone-900">{value}</p>
          </Card>
        ))}
      </div>

      <Card className="p-5">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <h2 className="font-serif text-lg font-bold text-stone-900">Recent Platform Orders</h2>
          <Link to="/admin/orders" className="text-xs font-semibold text-terracotta hover:underline">
            Manage All Orders →
          </Link>
        </div>
        <div className="mt-3 space-y-2.5">
          {(data?.recentOrders || []).map((o) => (
            <div key={o.id} className="flex items-center justify-between rounded-xl bg-parchment p-3 text-xs">
              <div>
                <p className="font-bold text-stone-900">{o.order_number}</p>
                <p className="text-stone-500">
                  {new Date(o.created_at).toLocaleString()} · ₹{Number(o.total_amount).toLocaleString('en-IN')}
                </p>
              </div>
              <div className="flex gap-2">
                <Badge variant={o.payment_status === 'paid' ? 'success' : 'warning'}>{o.payment_status}</Badge>
                <Badge variant="info">{o.order_status}</Badge>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
