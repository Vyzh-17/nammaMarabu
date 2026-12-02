import React, { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Heart,
  Home,
  LogOut,
  MapPin,
  Menu,
  ShieldCheck,
  ShoppingBag,
  Store,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { KolamLogo } from '../components/KolamLogo';
import { DEFAULT_AVATAR_IMAGE } from '../lib/assets';

export default function PublicLayout() {
  const { profile, cart, systemHealth, logout } = useApp();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const cartCount = (cart?.items || []).reduce((sum, i) => sum + Number(i.quantity || 0), 0);

  const navLinks = [
    { to: '/', label: 'Home', shortLabel: 'Home', icon: Home },
    { to: '/marketplace', label: 'Craft Bazaar', shortLabel: 'Bazaar', icon: Store },
    { to: '/stories', label: 'Marabu Stories', shortLabel: 'Stories', icon: BookOpen },
    { to: '/map', label: 'Nearby Artisans', shortLabel: 'Map', icon: MapPin },
  ];

  const isRouteActive = (to) => {
    if (to === '/') return location.pathname === '/';
    return location.pathname === to || location.pathname.startsWith(`${to}/`);
  };

  return (
    <div className="flex min-h-screen flex-col bg-parchment">
      {/* Top Heritage Announcement Bar + Block-print Trim */}
      <div className="truncate bg-[#5B120C] px-3 py-1.5 text-center text-[11px] font-semibold tracking-wide text-[#FFF8EB] sm:px-4 sm:py-2 sm:text-xs">
        ✦ நம்ம மரபு · भारत के ग्रामीण शिल्प · Handmade Crafts Across India ✦
      </div>
      <div className="desi-block-trim w-full" />

      {!systemHealth?.supabaseConfigured && (
        <div className="bg-amber-900 px-4 py-2 text-center text-xs font-medium text-amber-50">
          Setup Notice: Add your <code>SUPABASE_URL</code>, <code>SUPABASE_ANON_KEY</code>, and{' '}
          <code>SUPABASE_SERVICE_ROLE_KEY</code> in <code>.env</code> and run the SQL migrations.
        </div>
      )}

      <header className="sticky top-0 z-40 border-b-2 border-sindoor/15 bg-parchment/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sindoor/20 bg-white text-earth transition hover:bg-khadi md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <Link to="/" className="group flex min-w-0 items-center gap-2.5 sm:gap-3">
              <KolamLogo className="h-full w-full transition duration-300 group-hover:rotate-12" />
              <div className="min-w-0">
                <div className="truncate font-serif text-lg font-bold tracking-tight text-earth sm:text-2xl">
                  namma<span className="text-sindoor">Marabu</span>
                </div>
                <p className="hidden text-[10px] font-bold uppercase tracking-[0.14em] text-sindoor sm:block">
                  நம்ம மரபு · All-India Rural Craft Bazaar
                </p>
              </div>
            </Link>
          </div>

          <nav className="hidden items-center gap-1 md:flex lg:gap-1.5">
            {navLinks.map(({ to, label, icon: Icon }) => {
              const active = isRouteActive(to);
              return (
                <Link
                  key={to}
                  to={to}
                  className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-[13px] font-semibold transition lg:px-3.5 ${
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

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            {profile ? (
              <>
                <Link
                  to="/wishlist"
                  className="hidden rounded-xl border border-sindoor/20 bg-white p-2 text-sindoor hover:bg-khadi sm:inline-flex"
                  title="Wishlist"
                  aria-label="Wishlist"
                >
                  <Heart className="h-4 w-4" />
                </Link>
                <Link
                  to="/cart"
                  aria-label={`Cart (${cartCount} items)`}
                  className="relative inline-flex h-10 items-center gap-1.5 rounded-xl border border-sindoor/20 bg-white px-2.5 text-xs font-semibold text-stone-800 hover:bg-khadi sm:h-auto sm:px-3 sm:py-2"
                >
                  <ShoppingBag className="h-4 w-4 text-sindoor" />
                  <span className="hidden lg:inline">Koodai / Cart</span>
                  {cartCount > 0 && (
                    <span className="rounded-full bg-sindoor px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {cartCount}
                    </span>
                  )}
                </Link>
                {profile.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="hidden items-center gap-1.5 rounded-xl border border-mehendi/30 bg-emerald-50 px-3 py-2 text-xs font-semibold text-mehendi hover:bg-emerald-100 md:inline-flex"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Admin</span>
                  </Link>
                )}
                <Link
                  to="/profile"
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#5B120C] px-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#8C1D13] sm:h-auto sm:px-3 sm:py-1.5"
                >
                  <img
                    src={profile.avatar_url || DEFAULT_AVATAR_IMAGE}
                    alt={profile.full_name}
                    className="h-6 w-6 rounded-full border border-white/80 object-cover sm:h-5 sm:w-5"
                  />
                  <span className="hidden max-w-[110px] truncate sm:inline">{profile.full_name}</span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="hidden rounded-xl border border-sindoor/20 bg-white p-2 text-stone-700 hover:bg-khadi md:inline-flex"
                  title="Logout"
                  aria-label="Logout"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl border border-sindoor/30 bg-white px-3 py-2 text-xs font-semibold text-sindoor hover:bg-khadi sm:px-3.5"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="hidden rounded-xl bg-sindoor px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-maroon sm:inline-flex"
                >
                  Join / Register
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Mobile Slide-down Menu Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-sindoor/15 bg-parchment px-3 py-3 shadow-lg md:hidden">
            <nav className="grid grid-cols-1 gap-1.5">
              {navLinks.map(({ to, label, icon: Icon }) => {
                const active = isRouteActive(to);
                return (
                  <Link
                    key={to}
                    to={to}
                    className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                      active ? 'bg-sindoor text-white shadow-sm' : 'bg-white text-stone-800 hover:bg-khadi'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{label}</span>
                  </Link>
                );
              })}

              {profile ? (
                <>
                  <div className="my-1 border-t border-sindoor/15" />
                  <Link
                    to="/wishlist"
                    className="flex min-h-[44px] items-center gap-3 rounded-xl bg-white px-3.5 py-2.5 text-sm font-semibold text-stone-800 hover:bg-khadi"
                  >
                    <Heart className="h-4 w-4 text-sindoor" />
                    <span>Saved Wishlist</span>
                  </Link>
                  {profile.role === 'admin' && (
                    <Link
                      to="/admin"
                      className="flex min-h-[44px] items-center gap-3 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm font-semibold text-mehendi"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      <span>Admin Console</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                    className="flex min-h-[44px] w-full items-center gap-3 rounded-xl bg-rose-50 px-3.5 py-2.5 text-left text-sm font-semibold text-rose-700"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign Out ({profile.full_name})</span>
                  </button>
                </>
              ) : (
                <div className="mt-1 grid grid-cols-2 gap-2 border-t border-sindoor/15 pt-2.5">
                  <Link
                    to="/login"
                    className="flex min-h-[44px] items-center justify-center rounded-xl border border-sindoor/30 bg-white text-sm font-semibold text-sindoor"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="flex min-h-[44px] items-center justify-center rounded-xl bg-sindoor text-sm font-semibold text-white"
                  >
                    Join / Register
                  </Link>
                </div>
              )}
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <div className="desi-block-trim w-full" />
      <div className="desi-toran-strip w-full" />
      <footer className="bg-[#36120B] pb-24 pt-8 text-xs text-[#F5E6D3] md:py-10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-4 sm:px-6">
          <div className="flex items-start gap-3.5 sm:items-center sm:gap-4">
            <KolamLogo variant="light" className="h-10 w-10 shrink-0 sm:h-12 sm:w-12" />
            <div>
              <span className="font-serif text-base font-bold text-white sm:text-lg">
                nammaMarabu · நம்ம மரபு
              </span>
              <p className="mt-1 max-w-md text-[11px] leading-relaxed text-[#EED9B7]">
                வணக்கம் · नमस्ते · Born in Tamil Nadu, uniting village artisans across every corner
                of India with Sikku Kolam heritage, verified gov credentials, and multilingual commerce.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2.5 font-semibold text-white">
            <Link to="/marketplace" className="hover:underline">Craft Bazaar</Link>
            <Link to="/stories" className="hover:underline">Marabu Stories</Link>
            <Link to="/map" className="hover:underline">Nearby Workshops</Link>
            <Link to="/register" className="hover:underline">Artisan Onboarding</Link>
          </div>
        </div>
      </footer>

      {/* Sticky Mobile Bottom Tab Navigation */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-sindoor/20 bg-parchment/95 px-1 pb-[max(env(safe-area-inset-bottom),6px)] pt-1.5 shadow-[0_-4px_16px_rgba(91,18,12,0.08)] backdrop-blur-md md:hidden"
      >
        {navLinks.map(({ to, shortLabel, icon: Icon }) => {
          const active = isRouteActive(to);
          return (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1 text-[10px] font-bold transition ${
                active ? 'text-sindoor' : 'text-stone-600'
              }`}
            >
              <div
                className={`flex h-7 w-10 items-center justify-center rounded-full transition ${
                  active ? 'bg-sindoor/12 text-sindoor' : ''
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
              </div>
              <span>{shortLabel}</span>
            </Link>
          );
        })}
        <Link
          to={profile ? '/profile' : '/login'}
          className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1 text-[10px] font-bold transition ${
            isRouteActive(profile ? '/profile' : '/login') ? 'text-sindoor' : 'text-stone-600'
          }`}
        >
          <div
            className={`flex h-7 w-10 items-center justify-center rounded-full transition ${
              isRouteActive(profile ? '/profile' : '/login') ? 'bg-sindoor/12 text-sindoor' : ''
            }`}
          >
            <User className="h-[18px] w-[18px]" />
          </div>
          <span>{profile ? 'Profile' : 'Account'}</span>
        </Link>
      </nav>
    </div>
  );
}
