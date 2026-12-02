import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  ExternalLink,
  Heart,
  MapPin,
  MessageSquare,
  Package,
  PlusCircle,
  ShieldCheck,
  ShoppingBag,
  Star,
  User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiFetch } from '../../lib/api';
import { Badge, Card } from '../../components/ui/Primitives';
import { DEFAULT_AVATAR_IMAGE } from '../../lib/assets';

import CustomerProfilePage from '../customer/CustomerProfilePage';
import MyOrdersPage from '../customer/MyOrdersPage';
import WishlistPage from '../customer/WishlistPage';
import AddressesPage from '../customer/AddressesPage';
import MyReviewsPage from '../customer/MyReviewsPage';

import ArtisanDashboardPage from '../artisan/ArtisanDashboardPage';
import ArtisanProductsPage from '../artisan/ArtisanProductsPage';
import ArtisanOrdersPage from '../artisan/ArtisanOrdersPage';
import ArtisanEditProfilePage from '../artisan/ArtisanEditProfilePage';
import ArtisanReviewsPage from '../artisan/ArtisanReviewsPage';

export default function ProfilePage() {
  const { profile, artisanProfile, refreshMe, notify } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const isArtisan = profile?.role === 'artisan';
  const defaultTab = isArtisan ? 'products' : 'orders';
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || defaultTab);

  useEffect(() => {
    const paramTab = searchParams.get('tab');
    if (paramTab) setActiveTab(paramTab);
    else setActiveTab(isArtisan ? 'products' : 'orders');
  }, [isArtisan, searchParams]);

  const switchTab = (tabId) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId });
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('avatar', file);
    try {
      await apiFetch('/api/auth/avatar', { method: 'POST', body: fd });
      await refreshMe();
      notify('Profile photo updated!', 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const artisanTabs = [
    { id: 'products', label: 'My Products', icon: Package },
    { id: 'orders', label: 'Customer Orders', icon: ShoppingBag },
    { id: 'overview', label: 'Overview & Sales', icon: Star },
    { id: 'story', label: 'Edit Profile & Story', icon: User },
    { id: 'reviews', label: 'Reviews', icon: MessageSquare },
  ];

  const customerTabs = [
    { id: 'orders', label: 'My Orders', icon: Package },
    { id: 'wishlist', label: 'Wishlist', icon: Heart },
    { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
    { id: 'reviews', label: 'My Reviews', icon: MessageSquare },
    { id: 'settings', label: 'Edit Profile', icon: User },
  ];

  const tabs = isArtisan ? artisanTabs : customerTabs;

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-3.5 py-5 sm:space-y-6 sm:px-6 sm:py-8">
      {/* Normal Unified Profile Header */}
      <Card className="p-4 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 sm:gap-5">
          <div className="flex items-center gap-3.5 sm:gap-4">
            <label className="group relative shrink-0 cursor-pointer" title="Change profile photo">
              <img
                src={profile?.avatar_url || DEFAULT_AVATAR_IMAGE}
                alt={profile?.full_name}
                className="h-16 w-16 rounded-2xl border border-stone-200 object-cover sm:h-20 sm:w-20"
              />
              <span className="absolute inset-0 flex items-center justify-center rounded-2xl bg-stone-950/50 text-[10px] font-semibold text-white opacity-0 transition group-hover:opacity-100">
                Change
              </span>
              <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
            </label>

            <div>
              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                <h1 className="font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
                  {profile?.full_name}
                </h1>
                {isArtisan && artisanProfile && (
                  <Badge
                    variant={
                      artisanProfile.verification_status === 'verified' ? 'success' : 'warning'
                    }
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {artisanProfile.verification_status === 'verified'
                      ? 'Verified Artisan'
                      : `Verification: ${artisanProfile.verification_status}`}
                  </Badge>
                )}
              </div>
              <p className="mt-1 text-xs text-stone-500">
                {profile?.email}
                {profile?.phone ? ` · ${profile.phone}` : ''}
                {isArtisan && artisanProfile?.craft_specialization
                  ? ` · ${artisanProfile.craft_specialization}`
                  : ''}
              </p>
              {isArtisan && artisanProfile && (
                <p className="mt-1 flex items-center gap-1 text-xs text-stone-500">
                  <MapPin className="h-3.5 w-3.5 text-terracotta" />
                  {[
                    artisanProfile.village,
                    artisanProfile.district,
                    artisanProfile.state,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isArtisan && artisanProfile && (
              <>
                <Link
                  to={`/artisans/${artisanProfile.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-800 hover:bg-sand"
                >
                  <span>View Public Profile</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
                {artisanProfile.verification_status === 'verified' && (
                  <Link
                    to="/products/new"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-terracotta px-4 py-2 text-xs font-semibold text-white hover:bg-terracotta-dark"
                  >
                    <PlusCircle className="h-4 w-4" />
                    <span>Add Product</span>
                  </Link>
                )}
              </>
            )}
            {!isArtisan && (
              <Link
                to="/cart"
                className="inline-flex items-center gap-1.5 rounded-xl bg-terracotta px-4 py-2 text-xs font-semibold text-white hover:bg-terracotta-dark"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>Go to Cart</span>
              </Link>
            )}
            {profile?.role === 'admin' && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Open Admin Panel</span>
              </Link>
            )}
          </div>
        </div>

        {/* Clean Horizontal Profile Tabs */}
        <div className="no-scrollbar mt-5 flex flex-nowrap gap-1.5 overflow-x-auto border-t border-stone-200 pt-3.5 sm:mt-6 sm:flex-wrap sm:pt-4">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => switchTab(id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === id
                  ? 'bg-stone-900 text-white shadow-sm'
                  : 'text-stone-600 hover:bg-sand hover:text-stone-900'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </Card>

      {/* Active Profile Section */}
      <div>
        {isArtisan ? (
          <>
            {activeTab === 'products' && <ArtisanProductsPage />}
            {activeTab === 'orders' && <ArtisanOrdersPage />}
            {activeTab === 'overview' && <ArtisanDashboardPage />}
            {activeTab === 'story' && <ArtisanEditProfilePage />}
            {activeTab === 'reviews' && <ArtisanReviewsPage />}
          </>
        ) : (
          <>
            {activeTab === 'orders' && <MyOrdersPage />}
            {activeTab === 'wishlist' && <WishlistPage />}
            {activeTab === 'addresses' && <AddressesPage />}
            {activeTab === 'reviews' && <MyReviewsPage />}
            {activeTab === 'settings' && <CustomerProfilePage />}
          </>
        )}
      </div>
    </div>
  );
}
