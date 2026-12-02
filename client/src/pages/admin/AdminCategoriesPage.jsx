import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { Button, Card, Input } from '../../components/ui/Primitives';

export default function AdminCategoriesPage() {
  const { notify } = useApp();
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const load = () => {
    apiFetch('/api/admin/categories').then((d) => setCategories(d.categories || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/categories', {
        method: 'POST',
        body: JSON.stringify({ name, description }),
      });
      setName('');
      setDescription('');
      notify('Category created!', 'success');
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    await apiFetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-3 lg:col-span-7">
        <h2 className="font-serif text-2xl font-bold text-stone-900">Craft Categories</h2>
        {categories.map((c) => (
          <Card key={c.id} className="flex items-center justify-between p-4 text-xs">
            <div>
              <p className="font-serif text-base font-bold text-stone-900">{c.name}</p>
              <p className="text-stone-500">{c.description}</p>
            </div>
            <button type="button" onClick={() => handleDelete(c.id)} className="text-rose-600">
              <Trash2 className="h-4 w-4" />
            </button>
          </Card>
        ))}
      </div>

      <Card className="h-fit p-5 lg:col-span-5">
        <h3 className="font-serif text-lg font-bold text-stone-900">Add Craft Category</h3>
        <form onSubmit={handleAdd} className="mt-3 space-y-3">
          <Input label="Category Name *" required value={name} onChange={(e) => setName(e.target.value)} />
          <Input label="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
          <Button type="submit" className="w-full">Create Category</Button>
        </form>
      </Card>
    </div>
  );
}
