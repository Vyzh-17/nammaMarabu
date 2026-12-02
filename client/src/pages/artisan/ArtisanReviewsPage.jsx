import React, { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { Card } from '../../components/ui/Primitives';

export default function ArtisanReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [dashboard, setDashboard] = useState(null);

  useEffect(() => {
    Promise.all([
      apiFetch('/api/reviews/artisan/mine').catch(() => ({ reviews: [] })),
      apiFetch('/api/artisans/me/dashboard').catch(() => null),
    ]).then(([rData, dData]) => {
      setReviews(rData.reviews || []);
      setDashboard(dData);
    });
  }, []);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-xs font-semibold text-stone-500">Total Sales Revenue</p>
          <p className="mt-1 font-serif text-3xl font-bold text-terracotta">
            ₹{Number(dashboard?.stats?.totalSales || 0).toLocaleString('en-IN')}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold text-stone-500">Completed Orders</p>
          <p className="mt-1 font-serif text-3xl font-bold text-stone-900">
            {dashboard?.stats?.completedOrders || 0}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold text-stone-500">Average Rating</p>
          <p className="mt-1 flex items-center gap-1.5 font-serif text-3xl font-bold text-amber-900">
            <Star className="h-6 w-6 fill-amber-600 text-amber-800" />
            {Number(dashboard?.stats?.averageRating || 0).toFixed(1)}
          </p>
        </Card>
      </div>

      <h2 className="font-serif text-2xl font-bold text-stone-900">Customer Reviews</h2>
      <div className="space-y-3">
        {reviews.length === 0 ? (
          <Card className="p-8 text-center text-sm text-stone-500">No verified customer reviews yet.</Card>
        ) : (
          reviews.map((r) => (
            <Card key={r.id} className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-stone-900">{r.products?.translated_name}</p>
                  <p className="text-xs text-stone-500">By {r.profiles?.full_name}</p>
                </div>
                <span className="text-sm text-amber-800">{'★'.repeat(r.rating)}</span>
              </div>
              <p className="mt-2 text-sm text-stone-700">{r.comment}</p>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
