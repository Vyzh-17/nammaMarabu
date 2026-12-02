import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch, getStoredSession, setStoredSession } from '../lib/api';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [profile, setProfile] = useState(null);
  const [artisanProfile, setArtisanProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState({ items: [], subtotal: 0, shippingCharge: 0, totalAmount: 0 });
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const [systemHealth, setSystemHealth] = useState({ supabaseConfigured: true, razorpayConfigured: true });
  const [toast, setToast] = useState(null);

  const notify = (message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => setToast(null), 4000);
  };

  const loadCartAndWishlist = async () => {
    try {
      const [cData, wData] = await Promise.all([apiFetch('/api/cart'), apiFetch('/api/wishlist')]);
      setCart(cData);
      setWishlistIds(new Set((wData.items || []).map((i) => i.product_id)));
    } catch {
      // ignore
    }
  };

  const refreshMe = async () => {
    const session = getStoredSession();
    if (!session?.access_token) {
      setProfile(null);
      setArtisanProfile(null);
      setAuthLoading(false);
      return null;
    }
    try {
      const data = await apiFetch('/api/auth/me');
      setProfile(data.profile);
      setArtisanProfile(data.artisanProfile || null);
      if (data.profile) {
        await loadCartAndWishlist();
      }
      return data.profile;
    } catch {
      setStoredSession(null);
      setProfile(null);
      setArtisanProfile(null);
      return null;
    } finally {
      setAuthLoading(false);
    }
  };

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => setSystemHealth(d))
      .catch(() => {});
    refreshMe();
  }, []);

  const setAuthSession = async (session, prof, ap = null) => {
    setStoredSession(session);
    setProfile(prof);
    setArtisanProfile(ap);
    if (prof) await loadCartAndWishlist();
  };

  const logout = async () => {
    await apiFetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setStoredSession(null);
    setProfile(null);
    setArtisanProfile(null);
    setCart({ items: [], subtotal: 0, shippingCharge: 0, totalAmount: 0 });
    setWishlistIds(new Set());
  };

  const addToCart = async (productId, quantity = 1) => {
    const data = await apiFetch('/api/cart/items', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity }),
    });
    setCart(data);
    notify('Added to cart', 'success');
    return data;
  };

  const toggleWishlist = async (productId) => {
    const data = await apiFetch('/api/wishlist/toggle', {
      method: 'POST',
      body: JSON.stringify({ productId }),
    });
    setWishlistIds((prev) => {
      const next = new Set(prev);
      if (data.saved) next.add(productId);
      else next.delete(productId);
      return next;
    });
    notify(data.saved ? 'Saved to wishlist' : 'Removed from wishlist', 'info');
    return data.saved;
  };

  return (
    <AppContext.Provider
      value={{
        profile,
        artisanProfile,
        authLoading,
        cart,
        setCart,
        wishlistIds,
        systemHealth,
        toast,
        notify,
        refreshMe,
        loadCartAndWishlist,
        setAuthSession,
        logout,
        addToCart,
        toggleWishlist,
      }}
    >
      {children}
      {toast && (
        <div
          className={`fixed bottom-20 left-4 right-4 z-50 rounded-xl px-4 py-3 text-center text-xs font-semibold text-white shadow-lg transition md:bottom-5 md:left-auto md:right-5 md:max-w-sm md:text-left ${
            toast.type === 'error'
              ? 'bg-rose-600'
              : toast.type === 'success'
              ? 'bg-emerald-700'
              : 'bg-stone-900'
          }`}
        >
          {toast.message}
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
