import React, { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { Badge, Button, Card } from '../../components/ui/Primitives';

export default function AdminUsersPage() {
  const { notify } = useApp();
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState('');
  const [role, setRole] = useState('all');

  const load = () => {
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (role !== 'all') params.set('role', role);
    apiFetch(`/api/admin/users?${params.toString()}`).then((d) => setUsers(d.users || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, [role]);

  const toggleStatus = async (u) => {
    const next = u.account_status === 'active' ? 'suspended' : 'active';
    await apiFetch(`/api/admin/users/${u.id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ accountStatus: next }),
    });
    notify(`Account ${next}`, 'info');
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-2xl font-bold text-stone-900">User Management</h2>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <input
            type="text"
            placeholder="Search name or email..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load()}
            className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs sm:w-auto sm:py-1.5"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs sm:w-auto sm:py-1.5"
          >
            <option value="all">All Roles</option>
            <option value="customer">Customers</option>
            <option value="artisan">Artisans</option>
            <option value="admin">Admins</option>
          </select>
        </div>
      </div>

      <div className="space-y-2.5">
        {users.map((u) => (
          <Card key={u.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-xs">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-stone-900">{u.full_name}</span>
                <Badge variant="info">{u.role}</Badge>
                <Badge variant={u.account_status === 'active' ? 'success' : 'danger'}>
                  {u.account_status}
                </Badge>
              </div>
              <p className="mt-1 text-stone-500">{u.email} · {u.phone || 'No phone'}</p>
            </div>
            {u.role !== 'admin' && (
              <Button
                size="sm"
                variant={u.account_status === 'active' ? 'danger' : 'success'}
                onClick={() => toggleStatus(u)}
              >
                {u.account_status === 'active' ? 'Suspend' : 'Reactivate'}
              </Button>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
