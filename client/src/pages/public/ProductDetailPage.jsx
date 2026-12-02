import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Flag,
  Heart,
  Languages,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Star,
  Trash2,
  Zap,
} from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { DEFAULT_AVATAR_IMAGE, DEFAULT_PRODUCT_IMAGE } from '../../lib/assets';
import { Badge, Button, Card } from '../../components/ui/Primitives';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { profile, wishlistIds, toggleWishlist, addToCart, notify } = useApp();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [activeImage, setActiveImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  // Review form
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewFile, setReviewFile] = useState(null);
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadDetail = async () => {
    setLoading(true);
    try {
      const data = await apiFetch(`/api/products/${id}`);
      setProduct(data.product);
      setReviews(data.reviews || []);
      const imgs = data.product?.product_images || [];
      const primary = imgs.find((i) => i.is_primary)?.image_url || imgs[0]?.image_url || DEFAULT_PRODUCT_IMAGE;
      setActiveImage(primary);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl p-8">
        <div className="h-96 animate-pulse rounded-3xl bg-sand" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl p-12 text-center">
        <h2 className="font-serif text-2xl font-bold">Product not found</h2>
      </div>
    );
  }

  const artisan = product.artisan_profiles || {};
  const artisanUser = artisan.profiles || {};
  const images = product.product_images || [];
  const isSaved = wishlistIds.has(product.id);

  const handleAddToCart = async () => {
    if (!profile) return navigate('/login');
    try {
      await addToCart(product.id, quantity);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleBuyNow = () => {
    if (!profile) return navigate('/login');
    navigate(`/checkout?buyNow=${product.id}&qty=${quantity}`);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!profile) return navigate('/login');
    setSubmittingReview(true);
    try {
      const form = new FormData();
      form.append('productId', product.id);
      form.append('rating', String(rating));
      form.append('comment', comment);
      if (reviewFile) form.append('image', reviewFile);

      await apiFetch('/api/reviews', { method: 'POST', body: form });
      notify('Verified purchase review published!', 'success');
      setComment('');
      setReviewFile(null);
      await loadDetail();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await apiFetch(`/api/reviews/${reviewId}`, { method: 'DELETE' });
      notify('Review deleted', 'info');
      await loadDetail();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleReportProduct = async () => {
    if (!profile) return navigate('/login');
    const reason = window.prompt('Why are you reporting this product listing?');
    if (!reason) return;
    try {
      await apiFetch(`/api/products/${product.id}/report`, {
        method: 'POST',
        body: JSON.stringify({ reason }),
      });
      notify('Report submitted for admin review.', 'info');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-3.5 py-5 sm:space-y-12 sm:px-6 sm:py-8">
      <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="space-y-3 lg:col-span-6">
          <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
            <img
              src={activeImage}
              alt={product.translated_name}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {images.map((img) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImage(img.image_url)}
                  className={`h-20 w-24 shrink-0 overflow-hidden rounded-xl border-2 ${
                    activeImage === img.image_url ? 'border-terracotta' : 'border-stone-200'
                  }`}
                >
                  <img src={img.image_url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info & Buy Actions */}
        <div className="space-y-5 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="default">{product.categories?.name || 'Handmade Craft'}</Badge>
              <Badge variant="info">
                <Languages className="h-3 w-3" />
                Listed in {product.original_language?.toUpperCase()}
              </Badge>
            </div>
            <button
              type="button"
              onClick={handleReportProduct}
              className="inline-flex items-center gap-1 text-xs text-stone-400 hover:text-rose-600"
            >
              <Flag className="h-3.5 w-3.5" />
              <span>Report</span>
            </button>
          </div>

          <div>
            <h1 className="font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
              {product.translated_name}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="text-2xl font-bold text-terracotta sm:text-3xl">
                ₹{Number(product.price || 0).toLocaleString('en-IN')}
              </span>
              <span className="flex items-center gap-1 text-sm font-semibold text-amber-900">
                <Star className="h-4 w-4 fill-amber-600 text-amber-800" />
                {Number(product.average_rating || 0).toFixed(1)} ({product.review_count || 0} reviews)
              </span>
            </div>
            <p className="mt-1 text-xs font-semibold text-emerald-700">
              {product.stock_quantity > 0
                ? `${product.stock_quantity} available in stock`
                : 'Currently out of stock'}
            </p>
          </div>

          <Card className="space-y-3 p-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-indigoCraft">
                English Translation
              </p>
              <p className="mt-1 text-sm leading-relaxed text-stone-700">
                {product.translated_description}
              </p>
            </div>

            {product.original_language !== 'en' && (
              <div className="border-t border-stone-100 pt-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                  Original Artisan Description ({product.original_language?.toUpperCase()})
                </p>
                <p className="mt-1 text-xs font-semibold text-stone-800">{product.original_name}</p>
                <p className="mt-0.5 text-xs text-stone-600">{product.original_description}</p>
              </div>
            )}

            {(product.material || product.dimensions) && (
              <div className="flex flex-wrap gap-4 border-t border-stone-100 pt-3 text-xs text-stone-600">
                {product.material && (
                  <span>
                    <strong>Material:</strong> {product.material}
                  </span>
                )}
                {product.dimensions && (
                  <span>
                    <strong>Dimensions:</strong> {product.dimensions}
                  </span>
                )}
              </div>
            )}
          </Card>

          {/* Quantity & Cart / Buy Now */}
          <div className="space-y-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3 sm:space-y-0">
            <div className="flex items-center justify-between gap-3 sm:justify-start">
              <div className="flex items-center rounded-xl border border-stone-300 bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="min-h-[42px] px-3.5 py-2 text-sm font-bold text-stone-700"
                >
                  -
                </button>
                <span className="px-3 text-sm font-semibold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock_quantity || 1, q + 1))}
                  className="min-h-[42px] px-3.5 py-2 text-sm font-bold text-stone-700"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2.5 sm:order-last ${
                  isSaved
                    ? 'border-rose-200 bg-rose-50 text-rose-600'
                    : 'border-stone-300 bg-white text-stone-700 hover:bg-sand'
                }`}
                aria-label="Wishlist"
              >
                <Heart className={`h-5 w-5 ${isSaved ? 'fill-current' : ''}`} />
                <span className="text-xs font-semibold sm:hidden">
                  {isSaved ? 'Saved' : 'Save'}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-1 sm:gap-3">
              <Button
                onClick={handleAddToCart}
                disabled={!product.is_available || product.stock_quantity < 1}
                className="min-h-[44px] flex-1 py-3"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>Add to Cart</span>
              </Button>

              <Button
                variant="secondary"
                onClick={handleBuyNow}
                disabled={!product.is_available || product.stock_quantity < 1}
                className="min-h-[44px] flex-1 py-3"
              >
                <Zap className="h-4 w-4" />
                <span>Buy Now</span>
              </Button>
            </div>
          </div>

          {/* Artisan Profile & Story Snippet */}
          <Card className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={artisanUser.avatar_url || DEFAULT_AVATAR_IMAGE}
                  alt={artisanUser.full_name}
                  className="h-12 w-12 rounded-full object-cover"
                />
                <div>
                  <Link
                    to={`/artisans/${artisan.id}`}
                    className="font-serif text-lg font-bold text-stone-900 hover:text-terracotta"
                  >
                    {artisanUser.full_name}
                  </Link>
                  <p className="text-xs font-medium text-terracotta">{artisan.craft_specialization}</p>
                </div>
              </div>
              {artisan.verification_status === 'verified' && (
                <Badge variant="success">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Verified Artisan
                </Badge>
              )}
            </div>
            <p className="mt-2 flex items-center gap-1 text-xs text-stone-500">
              <MapPin className="h-3.5 w-3.5 text-terracotta" />
              {[artisan.village, artisan.district, artisan.state].filter(Boolean).join(', ')}
            </p>
            {(artisan.story_personal_journey || artisan.bio) && (
              <p className="mt-3 line-clamp-2 text-xs italic leading-relaxed text-stone-600">
                &ldquo;{artisan.story_personal_journey || artisan.bio}&rdquo;
              </p>
            )}
            <Link
              to={`/artisans/${artisan.id}`}
              className="mt-3 inline-block text-xs font-semibold text-indigoCraft hover:underline"
            >
              Visit Artisan Shop &amp; Full Craft Story →
            </Link>
          </Card>
        </div>
      </div>

      {/* Verified Purchase Reviews */}
      <section className="grid grid-cols-1 gap-8 border-t border-stone-200 pt-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <h2 className="font-serif text-2xl font-bold text-stone-900">
            Customer Reviews ({reviews.length})
          </h2>

          {reviews.length === 0 ? (
            <Card className="p-8 text-center text-sm text-stone-500">
              No reviews yet. Customers who have received this product can leave a verified purchase review.
            </Card>
          ) : (
            <div className="space-y-4">
              {reviews.map((r) => (
                <Card key={r.id} className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-stone-900">
                          {r.profiles?.full_name || 'Customer'}
                        </span>
                        {r.is_verified_purchase && (
                          <Badge variant="success">
                            <CheckCircle2 className="h-3 w-3" />
                            Verified Purchase
                          </Badge>
                        )}
                      </div>
                      <div className="mt-1 flex items-center gap-1 text-amber-800">
                        {Array.from({ length: r.rating }).map((_, idx) => (
                          <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                        ))}
                        <span className="ml-2 text-[11px] text-stone-400">
                          {new Date(r.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {profile?.id === r.customer_id && (
                      <button
                        type="button"
                        onClick={() => handleDeleteReview(r.id)}
                        className="text-xs text-rose-600 hover:underline"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <p className="mt-3 text-sm text-stone-700">{r.comment}</p>
                  {r.image_url && (
                    <img
                      src={r.image_url}
                      alt="Customer review"
                      className="mt-3 h-24 w-24 rounded-xl object-cover"
                    />
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <Card className="p-6">
            <h3 className="font-serif text-lg font-bold text-stone-900">Write a Review</h3>
            <p className="mt-1 text-xs text-stone-500">
              Verified-purchase protection: Only customers whose order for this item is marked{' '}
              <strong>delivered</strong> can post a review.
            </p>
            <form onSubmit={handleReviewSubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700">Star Rating</label>
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} Star{n > 1 ? 's' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                required
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience with craftsmanship, packaging, and quality..."
                className="w-full rounded-xl border border-stone-300 p-3 text-sm"
              />
              <div>
                <label className="block text-xs font-semibold text-stone-700">
                  Optional Photo
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setReviewFile(e.target.files?.[0] || null)}
                  className="mt-1 text-xs"
                />
              </div>
              <Button type="submit" disabled={submittingReview} className="w-full">
                {submittingReview ? 'Submitting...' : 'Submit Verified Review'}
              </Button>
            </form>
          </Card>
        </div>
      </section>
    </div>
  );
}
