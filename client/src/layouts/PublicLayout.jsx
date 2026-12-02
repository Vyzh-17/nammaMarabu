import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Heart,
  Home,
  LogOut,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Store,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { KolamLogo } from '../components/KolamLogo';
import { DEFAULT_AVATAR_IMAGE } from '../lib/assets';

export default function PublicLayout() {
  const { profile, cart, systemHealth, logout } = useApp();
  const location = useLocation();

  const cartCount = (cart?.items || []).reduce((sum, i) => sum + Number(i.quantity || 0), 0);

  const navLinks = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/marketplace', label: 'Craft Bazaar', icon: Store },
    { to: '/stories', label: 'Marabu Stories', icon: BookOpen },
    { to: '/map', label: 'Nearby Artisans', icon: MapPin },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-parchment">
      {/* Top Heritage Announcement Bar + Block-print Trim */}
      <div className="bg-[#5B120C] px-4 py-2 text-center text-xs font-semibold tracking-wide text-[#FFF8EB]">
        ✦ நம்ம மரபு · भारत के ग्रामीण शिल्प · Authentic Handmade Crafts Across India ✦
      </div>
      <div className="desi-block-trim w-full" />

      {!systemHealth?.supabaseConfigured && (
        <div className="bg-amber-900 px-4 py-2 text-center text-xs font-medium text-amber-50">
          Setup Notice: Add your <code>SUPABASE_URL</code>, <code>SUPABASE_ANON_KEY</code>, and{' '}
          <code>SUPABASE_SERVICE_ROLE_KEY</code> in <code>.env</code> and run the SQL migrations.
        </div>
      )}

      <header className="sticky top-0 z-40 border-b-2 border-sindoor/15 bg-parchment/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" className="group flex items-center gap-3">
            <KolamLogo className="h-full w-full transition duration-300 group-hover:rotate-12" />
            <div>
              <div className="font-serif text-xl font-bold tracking-tight text-earth sm:text-2xl">
                namma<span className="text-sindoor">Marabu</span>
              </div>
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-sindoor">
                நம்ம மரபு · All-India Rural Craft Bazaar
              </p>
            </div>
          </Link>

          <nav className="flex flex-wrap items-center gap-1 sm:gap-1.5">
            {navLinks.map(({ to, label, icon: Icon }) => {
              const active = location.pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[13px] font-semibold transition ${
                    active
                      ? 'bg-sindoor text-white shadow-sm'
                      : 'text-stone-800 hover:bg-khadi hover:text-sindoor'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            {profile ? (
              <>
                <Link
                  to="/wishlist"
                  className="rounded-xl border border-sindoor/20 bg-white p-2 text-sindoor hover:bg-khadi"
                  title="Wishlist"
                >
                  <Heart className="h-4 w-4" />
                </Link>
                <Link
                  to="/cart"
                  className="relative flex items-center gap-1.5 rounded-xl border border-sindoor/20 bg-white px-3 py-2 text-xs font-semibold text-stone-800 hover:bg-khadi"
                >
                  <ShoppingBag className="h-4 w-4 text-sindoor" />
                  <span>Koodai / Cart</span>
                  {cartCount > 0 && (
                    <span className="rounded-full bg-sindoor px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {cartCount}
                    </span>
                  )}
                </Link>
                {profile.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-1.5 rounded-xl border border-mehendi/30 bg-emerald-50 px-3 py-2 text-xs font-semibold text-mehendi hover:bg-emerald-100"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Admin</span>
                  </Link>
                )}
                <Link
                  to="/profile"
                  className="flex items-center gap-2 rounded-xl bg-[#5B120C] px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-[#8C1D13]"
                >
                  <img
                    src={profile.avatar_url || DEFAULT_AVATAR_IMAGE}
                    alt={profile.full_name}
                    className="h-5 w-5 rounded-full border border-white/80 object-cover"
                  />
                  <span className="max-w-[110px] truncate">{profile.full_name}</span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-xl border border-sindoor/20 bg-white p-2 text-stone-700 hover:bg-khadi"
                  title="Logout"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl border border-sindoor/30 bg-white px-3.5 py-2 text-xs font-semibold text-sindoor hover:bg-khadi"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-sindoor px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-maroon"
                >
                  Join / Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <div className="desi-block-trim w-full" />
      <div className="desi-toran-strip w-full" />
      <footer className="bg-[#36120B] py-10 text-xs text-[#F5E6D3]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <KolamLogo variant="light" className="h-12 w-12 shrink-0" />
            <div>
              <span className="font-serif text-lg font-bold text-white">
                nammaMarabu · நம்ம மரபு
              </span>
              <p className="mt-1 max-w-md text-[11px] text-[#EED9B7]">
                வணக்கம் · नमस्ते · Born in Tamil Nadu, uniting village artisans across every corner
                of India with Sikku Kolam heritage, verified gov credentials, and multilingual commerce.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-6 font-semibold text-white">
            <Link to="/marketplace" className="hover:underline">Craft Bazaar</Link>
            <Link to="/stories" className="hover:underline">Marabu Stories</Link>
            <Link to="/map" className="hover:underline">Nearby Workshops</Link>
            <Link to="/register" className="hover:underline">Artisan Onboarding</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
