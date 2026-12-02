import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit, Plus, Trash2 } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { DEFAULT_PRODUCT_IMAGE } from '../../lib/assets';
import { Badge, Card } from '../../components/ui/Primitives';

export default function ArtisanProductsPage() {
  const { notify } = useApp();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const data = await apiFetch('/api/products/mine');
      setProducts(data.products || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleToggleAvailability = async (p) => {
    try {
      await apiFetch(`/api/products/${p.id}`, {
        method: 'PUT',
        body: JSON.stringify({ isAvailable: !p.is_available }),
      });
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product permanently?')) return;
    try {
      await apiFetch(`/api/products/${id}`, { method: 'DELETE' });
      notify('Product deleted', 'info');
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-2xl font-bold text-stone-900">My Craft Products</h2>
        <Link
          to="/products/new"
          className="inline-flex items-center gap-2 rounded-xl bg-terracotta px-4 py-2 text-xs font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Product</span>
        </Link>
      </div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-sand" />
      ) : products.length === 0 ? (
        <Card className="p-10 text-center text-sm text-stone-500">
          You have not added any products yet.
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => {
            const img = p.product_images?.[0]?.image_url || DEFAULT_PRODUCT_IMAGE;
            return (
              <Card key={p.id} className="overflow-hidden">
                <img src={img} alt={p.translated_name} className="aspect-[4/3] w-full object-cover" />
                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant={p.is_published ? 'success' : 'warning'}>
                      {p.is_published ? 'Published' : 'Draft'}
                    </Badge>
                    <span className="text-sm font-bold text-terracotta">
                      ₹{Number(p.price).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <h3 className="font-serif text-base font-bold text-stone-900">{p.translated_name}</h3>
                  <p className="text-xs text-stone-500">
                    Original ({p.original_language}): {p.original_name}
                  </p>
                  <p className="text-xs text-stone-600">
                    Stock: {p.stock_quantity} · {p.is_available ? 'Available' : 'Unavailable'}
                  </p>
                  <div className="flex items-center justify-between border-t border-stone-100 pt-3">
                    <div className="flex gap-2">
                      <Link
                        to={`/products/${p.id}/edit`}
                        className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-2.5 py-1 text-xs font-semibold text-stone-700 hover:bg-sand"
                      >
                        <Edit className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleToggleAvailability(p)}
                        className="rounded-lg border border-stone-300 px-2.5 py-1 text-xs font-semibold text-stone-700 hover:bg-sand"
                      >
                        {p.is_available ? 'Pause' : 'Enable'}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id)}
                      className="text-rose-600 hover:text-rose-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
