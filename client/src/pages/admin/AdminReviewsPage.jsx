import React, { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { Badge, Button, Card } from '../../components/ui/Primitives';

export default function AdminReviewsPage() {
  const { notify } = useApp();
  const [reviews, setReviews] = useState([]);

  const load = () => {
    apiFetch('/api/admin/reviews').then((d) => setReviews(d.reviews || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const moderate = async (id, moderationStatus) => {
    await apiFetch(`/api/admin/reviews/${id}/moderate`, {
      method: 'PATCH',
      body: JSON.stringify({ moderationStatus }),
    });
    notify(`Review marked ${moderationStatus}`, 'info');
    load();
  };

  return (
    <div className="space-y-5">
      <h2 className="font-serif text-2xl font-bold text-stone-900">Review Moderation</h2>
      <div className="space-y-3">
        {reviews.map((r) => (
          <Card key={r.id} className="flex flex-wrap items-center justify-between gap-4 p-4 text-xs">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-stone-900">{r.products?.translated_name}</span>
                <span className="text-amber-800">{'★'.repeat(r.rating)}</span>
                {r.is_reported && <Badge variant="danger">Reported: {r.report_reason}</Badge>}
                <Badge variant={r.moderation_status === 'active' ? 'success' : 'danger'}>
                  {r.moderation_status}
                </Badge>
              </div>
              <p className="mt-1 text-stone-700">{r.comment}</p>
              <p className="mt-0.5 text-stone-400">By {r.profiles?.full_name}</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="success" onClick={() => moderate(r.id, 'active')}>
                Keep Active
              </Button>
              <Button size="sm" variant="danger" onClick={() => moderate(r.id, 'removed')}>
                Remove Review
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
