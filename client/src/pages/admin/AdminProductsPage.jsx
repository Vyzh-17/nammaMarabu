import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { Badge, Button, Card } from '../../components/ui/Primitives';

export default function AdminProductsPage() {
  const { notify } = useApp();
  const [products, setProducts] = useState([]);

  const load = () => {
    apiFetch('/api/admin/products').then((d) => setProducts(d.products || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const moderate = async (id, moderationStatus, isPublished) => {
    await apiFetch(`/api/admin/products/${id}/moderate`, {
      method: 'PATCH',
      body: JSON.stringify({ moderationStatus, isPublished }),
    });
    notify(`Product marked ${moderationStatus}`, 'info');
    load();
  };

  const remove = async (id) => {
    if (!window.confirm('Delete product permanently?')) return;
    await apiFetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="space-y-5">
      <h2 className="font-serif text-2xl font-bold text-stone-900">Product Moderation</h2>
      <div className="space-y-3">
        {products.map((p) => (
          <Card key={p.id} className="flex flex-wrap items-center justify-between gap-4 p-4 text-xs">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-base font-bold text-stone-900">{p.translated_name}</span>
                <Badge variant={p.moderation_status === 'approved' ? 'success' : 'danger'}>
                  {p.moderation_status}
                </Badge>
                {(p.product_reports || []).length > 0 && (
                  <Badge variant="warning">{p.product_reports.length} report(s)</Badge>
                )}
              </div>
              <p className="mt-1 text-stone-500">
                Artisan: {p.artisan_profiles?.profiles?.full_name} · ₹{Number(p.price).toLocaleString('en-IN')} ·{' '}
                {p.categories?.name}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="success" onClick={() => moderate(p.id, 'approved', true)}>
                Approve
              </Button>
              <Button size="sm" variant="outline" onClick={() => moderate(p.id, 'rejected', false)}>
                Reject
              </Button>
              <button type="button" onClick={() => remove(p.id)} className="text-rose-600">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
