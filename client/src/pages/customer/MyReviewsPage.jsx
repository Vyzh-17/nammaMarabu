import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { Badge, Button, Card } from '../../components/ui/Primitives';

export default function MyReviewsPage() {
  const { notify } = useApp();
  const [reviews, setReviews] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');

  const load = () => {
    apiFetch('/api/reviews/mine').then((d) => setReviews(d.reviews || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleSaveEdit = async (id) => {
    await apiFetch(`/api/reviews/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ comment: editText }),
    });
    setEditingId(null);
    notify('Review updated!', 'success');
    load();
  };

  const handleDelete = async (id) => {
    await apiFetch(`/api/reviews/${id}`, { method: 'DELETE' });
    notify('Review deleted', 'info');
    load();
  };

  return (
    <div className="space-y-5">
      <h2 className="font-serif text-2xl font-bold text-stone-900">My Reviews</h2>
      {reviews.length === 0 ? (
        <Card className="p-10 text-center text-sm text-stone-500">
          You have not written any product reviews yet.
        </Card>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <Card key={r.id} className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-serif text-base font-bold text-stone-900">{r.products?.translated_name}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-amber-800">{'★'.repeat(r.rating)}</span>
                    <Badge variant="success">Verified Purchase</Badge>
                  </div>
                </div>
                <button type="button" onClick={() => handleDelete(r.id)} className="text-rose-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              {editingId === r.id ? (
                <div className="mt-3 space-y-2">
                  <textarea
                    rows={2}
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 p-2 text-sm"
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => handleSaveEdit(r.id)}>Save</Button>
                    <Button size="sm" variant="outline" onClick={() => setEditingId(null)}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <div className="mt-2">
                  <p className="text-sm text-stone-700">{r.comment}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(r.id);
                      setEditText(r.comment);
                    }}
                    className="mt-2 text-xs font-semibold text-indigoCraft hover:underline"
                  >
                    Edit Feedback
                  </button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
