import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import MarketplaceProductCard from '../../components/MarketplaceProductCard';

export default function MarketplacePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [categoryId, setCategoryId] = useState(searchParams.get('categoryId') || 'all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [location, setLocation] = useState('');
  const [minRating, setMinRating] = useState('');
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    apiFetch('/api/products/categories')
      .then((d) => setCategories(d.categories || []))
      .catch(() => {});
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (categoryId && categoryId !== 'all') params.set('categoryId', categoryId);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (location.trim()) params.set('location', location.trim());
      if (minRating) params.set('minRating', minRating);
      if (inStock) params.set('inStock', 'true');
      params.set('sort', sort);

      const data = await apiFetch(`/api/products?${params.toString()}`);
      setProducts(data.products || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [categoryId, minRating, inStock, sort]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchParams(q.trim() ? { q: q.trim() } : {});
    loadProducts();
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-sindoor">
            நம்ம மரபு · கைவினைச் சந்தை · Verified Rural Crafts
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-earth">
            nammaMarabu Craft Bazaar
          </h1>
        </div>

        <form onSubmit={handleSearch} className="flex w-full gap-2 sm:w-auto">
          <div className="relative flex-1 sm:w-80">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search products, craft, material, artisan..."
              className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pl-10 pr-3 text-sm focus:border-terracotta focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-terracotta px-5 py-2.5 text-sm font-semibold text-white hover:bg-terracotta-dark"
          >
            Search
          </button>
        </form>
      </div>

      {/* Filters Toolbar */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm md:grid-cols-12">
        <div className="flex items-center gap-2 text-xs font-bold text-stone-700 md:col-span-2">
          <SlidersHorizontal className="h-4 w-4 text-terracotta" />
          <span>Filters</span>
        </div>

        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-medium md:col-span-2"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <input
          type="number"
          placeholder="Min ₹"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
          onBlur={loadProducts}
          className="rounded-xl border border-stone-300 px-3 py-2 text-xs md:col-span-1"
        />
        <input
          type="number"
          placeholder="Max ₹"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          onBlur={loadProducts}
          className="rounded-xl border border-stone-300 px-3 py-2 text-xs md:col-span-1"
        />

        <input
          type="text"
          placeholder="Village / District / State"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && loadProducts()}
          className="rounded-xl border border-stone-300 px-3 py-2 text-xs md:col-span-2"
        />

        <select
          value={minRating}
          onChange={(e) => setMinRating(e.target.value)}
          className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-medium md:col-span-2"
        >
          <option value="">Any Rating</option>
          <option value="4">4★ &amp; above</option>
          <option value="3">3★ &amp; above</option>
        </select>

        <div className="flex items-center justify-between gap-2 md:col-span-2">
          <label className="flex items-center gap-1.5 text-xs font-medium text-stone-700">
            <input
              type="checkbox"
              checked={inStock}
              onChange={(e) => setInStock(e.target.checked)}
              className="accent-emerald-600"
            />
            <span>In Stock</span>
          </label>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-xs font-medium"
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Price ↑</option>
            <option value="price_desc">Price ↓</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-96 animate-pulse rounded-2xl bg-sand" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center">
          <h2 className="font-serif text-xl font-bold text-stone-800">No products found</h2>
          <p className="mt-1 text-sm text-stone-500">Try adjusting your filters or search terms.</p>
          <button
            type="button"
            onClick={() => {
              setQ('');
              setCategoryId('all');
              setMinPrice('');
              setMaxPrice('');
              setLocation('');
              setMinRating('');
              setInStock(false);
            }}
            className="mt-4 rounded-xl bg-terracotta px-5 py-2 text-xs font-semibold text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <MarketplaceProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
