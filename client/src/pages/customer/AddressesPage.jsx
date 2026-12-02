import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { Badge, Button, Card, Input } from '../../components/ui/Primitives';

export default function AddressesPage() {
  const { notify } = useApp();
  const [addresses, setAddresses] = useState([]);
  const [form, setForm] = useState({
    label: 'Home',
    recipientName: '',
    phone: '',
    addressLine1: '',
    city: '',
    state: '',
    pincode: '',
    isDefault: true,
  });

  const load = () => {
    apiFetch('/api/addresses').then((d) => setAddresses(d.addresses || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/addresses', { method: 'POST', body: JSON.stringify(form) });
      notify('Address saved!', 'success');
      setForm({ label: 'Home', recipientName: '', phone: '', addressLine1: '', city: '', state: '', pincode: '', isDefault: false });
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    await apiFetch(`/api/addresses/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-3 lg:col-span-7">
        <h2 className="font-serif text-2xl font-bold text-stone-900">Saved Delivery Addresses</h2>
        {addresses.map((a) => (
          <Card key={a.id} className="flex items-start justify-between p-4 text-xs">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-stone-900">{a.label}</span>
                {a.is_default && <Badge variant="success">Default</Badge>}
              </div>
              <p className="mt-1 font-semibold text-stone-800">{a.recipient_name} · {a.phone}</p>
              <p className="text-stone-600">{a.address_line1}, {a.city}, {a.state} - {a.pincode}</p>
            </div>
            <button type="button" onClick={() => handleDelete(a.id)} className="text-rose-600">
              <Trash2 className="h-4 w-4" />
            </button>
          </Card>
        ))}
      </div>

      <Card className="h-fit p-5 lg:col-span-5">
        <h3 className="font-serif text-lg font-bold text-stone-900">Add New Address</h3>
        <form onSubmit={handleAdd} className="mt-3 space-y-3">
          <Input label="Label" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} />
          <Input label="Recipient Name *" required value={form.recipientName} onChange={(e) => setForm({ ...form, recipientName: e.target.value })} />
          <Input label="Phone *" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input label="Address Line *" required value={form.addressLine1} onChange={(e) => setForm({ ...form, addressLine1: e.target.value })} />
          <div className="grid grid-cols-2 gap-2">
            <Input label="City *" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            <Input label="State *" required value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
          </div>
          <Input label="Pincode *" required value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} />
          <Button type="submit" className="w-full">Save Address</Button>
        </form>
      </Card>
    </div>
  );
}
