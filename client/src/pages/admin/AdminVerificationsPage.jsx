import React, { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, XCircle } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { Badge, Button, Card } from '../../components/ui/Primitives';

export default function AdminVerificationsPage() {
  const { notify } = useApp();
  const [items, setItems] = useState([]);

  const load = () => {
    apiFetch('/api/admin/verifications').then((d) => setItems(d.verifications || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleDecision = async (artisanId, status) => {
    const adminNotes = window.prompt(`Optional admin note for marking as ${status}:`, '') || '';
    try {
      await apiFetch(`/api/admin/verifications/${artisanId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, adminNotes }),
      });
      notify(`Artisan verification updated to ${status}`, 'success');
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div className="space-y-5">
      <h2 className="font-serif text-2xl font-bold text-stone-900">
        Artisan Government Card Verifications
      </h2>
      <div className="space-y-3">
        {items.map((v) => {
          const ap = v.artisan_profiles || {};
          const user = ap.profiles || {};
          return (
            <Card key={v.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div className="space-y-1 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-serif text-lg font-bold text-stone-900">{user.full_name}</span>
                  <Badge variant={v.status === 'verified' ? 'success' : v.status === 'rejected' ? 'danger' : 'warning'}>
                    {v.status}
                  </Badge>
                </div>
                <p className="text-stone-600">
                  {ap.craft_specialization} · {[ap.village, ap.district, ap.state].filter(Boolean).join(', ')}
                </p>
                <p className="text-stone-700">
                  Scheme: <strong>{v.card_scheme}</strong> · Card: <span className="font-mono">{v.card_number_masked}</span>
                </p>
                {v.signed_document_url && (
                  <a
                    href={v.signed_document_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-indigoCraft hover:underline"
                  >
                    <span>View Uploaded Card Document</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>

              <div className="flex gap-2">
                <Button size="sm" variant="success" onClick={() => handleDecision(ap.id, 'verified')}>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Approve
                </Button>
                <Button size="sm" variant="danger" onClick={() => handleDecision(ap.id, 'rejected')}>
                  <XCircle className="h-3.5 w-3.5" />
                  Reject
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
