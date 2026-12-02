import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, MapPin, ShieldCheck, ShoppingBag, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEFAULT_PRODUCT_IMAGE } from '../lib/assets';

export default function MarketplaceProductCard({ product }) {
  const { profile, wishlistIds, toggleWishlist, addToCart, notify } = useApp();
  const navigate = useNavigate();

  const images = product.product_images || [];
  const primaryImg =
    images.find((i) => i.is_primary)?.image_url ||
    images[0]?.image_url ||
    DEFAULT_PRODUCT_IMAGE;
  const artisan = product.artisan_profiles || {};
  const artisanName = artisan.profiles?.full_name || 'Verified Artisan';
  const isSaved = wishlistIds.has(product.id);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!profile) {
      notify('Please sign in to add items to your cart.', 'info');
      navigate('/login');
      return;
    }
    try {
      await addToCart(product.id, 1);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!profile) {
      navigate('/login');
      return;
    }
    try {
      await toggleWishlist(product.id);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <article className="desi-frame group flex flex-col overflow-hidden rounded-2xl border border-amber-900/15 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-amber-950/10">
      <Link to={`/products/${product.id}`} className="relative aspect-[4/3] overflow-hidden bg-sand">
        <img
          src={primaryImg}
          alt={product.translated_name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-md bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-stone-800 shadow-sm">
          {product.categories?.name || 'Handmade Craft'}
        </span>
        <button
          type="button"
          onClick={handleWishlist}
          className={`absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full shadow-sm transition ${
            isSaved ? 'bg-rose-600 text-white' : 'bg-white/95 text-stone-700 hover:bg-white'
          }`}
          aria-label="Toggle wishlist"
        >
          <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/products/${product.id}`} className="min-w-0 flex-1">
            <h3 className="font-serif text-base font-semibold leading-snug text-stone-900 group-hover:text-terracotta sm:text-lg">
              {product.translated_name}
            </h3>
          </Link>
          <span className="shrink-0 text-base font-bold tabular-nums text-stone-900">
            ₹{Number(product.price || 0).toLocaleString('en-IN')}
          </span>
        </div>

        {product.original_language !== 'en' && (
          <p className="mt-1 truncate text-[11px] text-stone-400">
            Original ({product.original_language.toUpperCase()}): {product.original_name}
          </p>
        )}

        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-stone-600">
          {product.translated_description}
        </p>

        <div className="mt-3 flex items-center justify-between text-xs text-stone-500">
          <span className="flex items-center gap-1 font-semibold text-amber-800">
            <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-700" />
            <span>{Number(product.average_rating || 0).toFixed(1)}</span>
            <span className="text-stone-500">({product.review_count || 0})</span>
          </span>
          <span className={product.stock_quantity > 0 ? 'text-emerald-700' : 'text-rose-600'}>
            {product.stock_quantity > 0 ? `${product.stock_quantity} in stock` : 'Out of stock'}
          </span>
        </div>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-2 border-t border-stone-100 pt-3">
            <Link
              to={`/artisans/${artisan.id}`}
              className="min-w-0 flex-1 hover:underline"
            >
              <p className="flex items-center gap-1 truncate text-xs font-semibold text-stone-800">
                <span className="truncate">{artisanName}</span>
                {artisan.verification_status === 'verified' && (
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                )}
              </p>
              <p className="flex items-center gap-1 truncate text-[11px] text-stone-500">
                <MapPin className="h-3 w-3 shrink-0 text-terracotta" />
                <span>{[artisan.village, artisan.state].filter(Boolean).join(', ')}</span>
              </p>
            </Link>

            <button
              type="button"
              disabled={!product.is_available || product.stock_quantity < 1}
              onClick={handleAddToCart}
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-terracotta px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-terracotta-dark disabled:opacity-40"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
