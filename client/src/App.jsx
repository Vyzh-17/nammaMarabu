import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import {
  BarChart3,
  Package,
  ShieldCheck,
  ShoppingBag,
  Star,
  Tags,
  Users,
} from 'lucide-react';
import { AppProvider } from './context/AppContext';
import ProtectedRoute from './components/ProtectedRoute';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Public & Unified Profile Pages
import HomePage from './pages/public/HomePage';
import MarketplacePage from './pages/public/MarketplacePage';
import ProductDetailPage from './pages/public/ProductDetailPage';
import ArtisanProfilePage from './pages/public/ArtisanProfilePage';
import ArtisanStoriesPage from './pages/public/ArtisanStoriesPage';
import NearbyMapPage from './pages/public/NearbyMapPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import ResetPasswordPage from './pages/public/ResetPasswordPage';
import ProfilePage from './pages/public/ProfilePage';

// Ecommerce & Artisan Action Pages (rendered inside normal PublicLayout)
import CartPage from './pages/customer/CartPage';
import CheckoutPage from './pages/customer/CheckoutPage';
import OrderDetailPage from './pages/customer/OrderDetailPage';
import WishlistPage from './pages/customer/WishlistPage';
import ArtisanProductFormPage from './pages/artisan/ArtisanProductFormPage';

// Admin Pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminVerificationsPage from './pages/admin/AdminVerificationsPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminReviewsPage from './pages/admin/AdminReviewsPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';

const ADMIN_NAV = [
  { to: '/admin', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/verifications', label: 'Artisan Verification', icon: ShieldCheck },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/orders', label: 'Orders & Refunds', icon: ShoppingBag },
  { to: '/admin/reviews', label: 'Reviews', icon: Star },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
];

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Unified Marketplace & Normal Profile Pages */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/marketplace" element={<MarketplacePage />} />
            <Route path="/products/:id" element={<ProductDetailPage />} />
            <Route path="/artisans/:id" element={<ArtisanProfilePage />} />
            <Route path="/stories" element={<ArtisanStoriesPage />} />
            <Route path="/map" element={<NearbyMapPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            {/* Normal Profile Page (role-aware tabs, no portal sidebar) */}
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />

            {/* Normal Ecommerce Pages */}
            <Route
              path="/cart"
              element={
                <ProtectedRoute>
                  <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6"><CartPage /></div>
                </ProtectedRoute>
              }
            />
            <Route
              path="/checkout"
              element={
                <ProtectedRoute>
                  <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6"><CheckoutPage /></div>
                </ProtectedRoute>
              }
            />
            <Route
              path="/wishlist"
              element={
                <ProtectedRoute>
                  <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6"><WishlistPage /></div>
                </ProtectedRoute>
              }
            />
            <Route
              path="/orders/:id"
              element={
                <ProtectedRoute>
                  <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6"><OrderDetailPage /></div>
                </ProtectedRoute>
              }
            />

            {/* Artisan Add / Edit Product Pages inside normal layout */}
            <Route
              path="/products/new"
              element={
                <ProtectedRoute allowedRoles={['artisan']}>
                  <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6"><ArtisanProductFormPage /></div>
                </ProtectedRoute>
              }
            />
            <Route
              path="/products/:id/edit"
              element={
                <ProtectedRoute allowedRoles={['artisan']}>
                  <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6"><ArtisanProductFormPage /></div>
                </ProtectedRoute>
              }
            />

            {/* Backwards-compatible redirects from old portal paths */}
            <Route path="/customer" element={<Navigate to="/profile" replace />} />
            <Route path="/customer/cart" element={<Navigate to="/cart" replace />} />
            <Route path="/customer/checkout" element={<Navigate to="/checkout" replace />} />
            <Route path="/customer/wishlist" element={<Navigate to="/wishlist" replace />} />
            <Route path="/customer/orders" element={<Navigate to="/profile?tab=orders" replace />} />
            <Route path="/customer/orders/:id" element={<Navigate to="/orders/:id" replace />} />
            <Route path="/artisan" element={<Navigate to="/profile" replace />} />
            <Route path="/artisan/products" element={<Navigate to="/profile?tab=products" replace />} />
            <Route path="/artisan/products/new" element={<Navigate to="/products/new" replace />} />
            <Route path="/artisan/orders" element={<Navigate to="/profile?tab=orders" replace />} />
          </Route>

          {/* Admin Console */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout
                  title="Platform Administration"
                  roleLabel="Admin Console"
                  navItems={ADMIN_NAV}
                />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path="verifications" element={<AdminVerificationsPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="reviews" element={<AdminReviewsPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
