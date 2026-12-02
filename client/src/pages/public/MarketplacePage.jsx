import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronDown, ChevronUp, Search, SlidersHorizontal } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import MarketplaceProductCard from '../../components/MarketplaceProductCard';

export default function MarketplacePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [categoryId, setCategoryId] = useState(searchParams.get('categoryId') || 'all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [location, setLocation] = useState('');
  const [minRating, setMinRating] = useState('');
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState('newest');

  const activeFilterCount =
    (categoryId !== 'all' ? 1 : 0) +
    (minPrice ? 1 : 0) +
    (maxPrice ? 1 : 0) +
    (location.trim() ? 1 : 0) +
    (minRating ? 1 : 0) +
    (inStock ? 1 : 0);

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
    <div className="mx-auto max-w-7xl space-y-4 px-3.5 py-5 sm:space-y-6 sm:px-6 sm:py-8">
      <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-sindoor">
            நம்ம மரபு · கைவினைச் சந்தை · Verified Rural Crafts
          </p>
          <h1 className="mt-1 font-serif text-2xl font-bold text-earth sm:text-3xl">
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
              placeholder="Search craft, material, artisan..."
              className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pl-10 pr-3 text-sm focus:border-terracotta focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="min-h-[42px] shrink-0 rounded-xl bg-terracotta px-4 py-2 text-sm font-semibold text-white hover:bg-terracotta-dark sm:px-5"
          >
            Search
          </button>
        </form>
      </div>

      {/* Mobile Swipeable Category Pills + Compact Filter/Sort Bar */}
      <div className="space-y-2.5 md:hidden">
        {categories.length > 0 && (
          <div className="no-scrollbar flex flex-nowrap gap-2 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => setCategoryId('all')}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                categoryId === 'all'
                  ? 'border-sindoor bg-sindoor text-white shadow-sm'
                  : 'border-stone-300 bg-white text-stone-700'
              }`}
            >
              All Crafts
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategoryId(c.id)}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  categoryId === c.id
                    ? 'border-sindoor bg-sindoor text-white shadow-sm'
                    : 'border-stone-300 bg-white text-stone-700'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowMobileFilters((v) => !v)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-800 shadow-sm"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-terracotta" />
            <span>More Filters</span>
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-sindoor px-1.5 py-0.5 text-[10px] font-bold text-white">
                {activeFilterCount}
              </span>
            )}
            {showMobileFilters ? (
              <ChevronUp className="h-3.5 w-3.5 text-stone-500" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 text-stone-500" />
            )}
          </button>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort products"
            className="min-h-[40px] rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-800 shadow-sm"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low → High</option>
            <option value="price_desc">Price: High → Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      {/* Filters Toolbar (Always shown on md+, collapsible drawer on mobile) */}
      <div
        className={`${
          showMobileFilters ? 'grid' : 'hidden md:grid'
        } grid-cols-1 gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm md:grid-cols-12`}
      >
        <div className="hidden items-center gap-2 text-xs font-bold text-stone-700 md:col-span-2 md:flex">
          <SlidersHorizontal className="h-4 w-4 text-terracotta" />
          <span>Filters</span>
        </div>

        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-xs font-medium md:col-span-2 md:py-2"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <div className="grid grid-cols-2 gap-2.5 md:col-span-2 md:gap-2">
          <input
            type="number"
            placeholder="Min ₹"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            onBlur={loadProducts}
            className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-xs md:py-2"
          />
          <input
            type="number"
            placeholder="Max ₹"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            onBlur={loadProducts}
            className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-xs md:py-2"
          />
        </div>

        <input
          type="text"
          placeholder="Village / District / State"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && loadProducts()}
          className="rounded-xl border border-stone-300 px-3 py-2.5 text-xs md:col-span-2 md:py-2"
        />

        <select
          value={minRating}
          onChange={(e) => setMinRating(e.target.value)}
          className="rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-xs font-medium md:col-span-2 md:py-2"
        >
          <option value="">Any Rating</option>
          <option value="4">4★ &amp; above</option>
          <option value="3">3★ &amp; above</option>
        </select>

        <div className="flex items-center justify-between gap-2 md:col-span-2">
          <label className="flex min-h-[36px] items-center gap-2 text-xs font-medium text-stone-700">
            <input
              type="checkbox"
              checked={inStock}
              onChange={(e) => setInStock(e.target.checked)}
              className="h-4 w-4 accent-emerald-600"
            />
            <span>In Stock Only</span>
          </label>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="hidden rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-xs font-medium md:block"
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Price ↑</option>
            <option value="price_desc">Price ↓</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>

        <div className="flex gap-2 md:hidden">
          <button
            type="button"
            onClick={() => {
              loadProducts();
              setShowMobileFilters(false);
            }}
            className="flex-1 rounded-xl bg-terracotta py-2.5 text-xs font-semibold text-white"
          >
            Apply Filters
          </button>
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
              setShowMobileFilters(false);
            }}
            className="rounded-xl border border-stone-300 px-4 py-2.5 text-xs font-semibold text-stone-700"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-80 animate-pulse rounded-2xl bg-sand sm:h-96" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center sm:p-12">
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
            className="mt-4 rounded-xl bg-terracotta px-5 py-2.5 text-xs font-semibold text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {products.map((p) => (
            <MarketplaceProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
