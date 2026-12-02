import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Trash2 } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { DEFAULT_PRODUCT_IMAGE } from '../../lib/assets';
import { Button, Card } from '../../components/ui/Primitives';

export default function WishlistPage() {
  const { addToCart, toggleWishlist } = useApp();
  const [items, setItems] = useState([]);

  const load = () => {
    apiFetch('/api/wishlist').then((d) => setItems(d.items || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-5">
      <h2 className="font-serif text-2xl font-bold text-stone-900">My Wishlist</h2>
      {items.length === 0 ? (
        <Card className="p-10 text-center text-sm text-stone-500">No saved crafts in your wishlist.</Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((w) => {
            const p = w.products || {};
            const img = p.product_images?.[0]?.image_url || DEFAULT_PRODUCT_IMAGE;
            return (
              <Card key={w.id} className="overflow-hidden">
                <img src={img} alt={p.translated_name} className="aspect-[4/3] w-full object-cover" />
                <div className="p-4 space-y-2">
                  <Link to={`/products/${p.id}`} className="font-serif text-base font-bold text-stone-900 hover:text-terracotta">
                    {p.translated_name}
                  </Link>
                  <p className="text-sm font-bold text-terracotta">₹{Number(p.price || 0).toLocaleString('en-IN')}</p>
                  <div className="flex gap-2 pt-2">
                    <Button size="sm" onClick={() => addToCart(p.id, 1)} className="flex-1">
                      <ShoppingBag className="h-3.5 w-3.5" />
                      Add to Cart
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={async () => {
                        await toggleWishlist(p.id);
                        load();
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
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
