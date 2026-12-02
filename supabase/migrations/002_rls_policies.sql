-- ArtisanConnect Row Level Security (RLS) Policies

CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT COALESCE((SELECT role = 'admin' FROM public.profiles WHERE id = auth.uid()), FALSE);
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.current_artisan_id()
RETURNS UUID AS $$
  SELECT id FROM public.artisan_profiles WHERE user_id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Enable RLS across all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.artisan_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.artisan_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;

-- PROFILES
CREATE POLICY "profiles_public_read_basic" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin() OR role = 'artisan');
CREATE POLICY "profiles_self_update" ON public.profiles
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_admin_all" ON public.profiles
  FOR ALL USING (public.is_admin());

-- CATEGORIES
CREATE POLICY "categories_public_read" ON public.categories
  FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "categories_admin_write" ON public.categories
  FOR ALL USING (public.is_admin());

-- ARTISAN PROFILES
CREATE POLICY "artisan_profiles_public_read" ON public.artisan_profiles
  FOR SELECT USING (verification_status = 'verified' OR user_id = auth.uid() OR public.is_admin());
CREATE POLICY "artisan_profiles_owner_insert" ON public.artisan_profiles
  FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "artisan_profiles_owner_update" ON public.artisan_profiles
  FOR UPDATE USING (user_id = auth.uid() OR public.is_admin())
  WITH CHECK (user_id = auth.uid() OR public.is_admin());

-- ARTISAN VERIFICATIONS
CREATE POLICY "verifications_owner_or_admin_read" ON public.artisan_verifications
  FOR SELECT USING (artisan_id = public.current_artisan_id() OR public.is_admin());
CREATE POLICY "verifications_owner_insert" ON public.artisan_verifications
  FOR INSERT WITH CHECK (artisan_id = public.current_artisan_id());
CREATE POLICY "verifications_admin_update" ON public.artisan_verifications
  FOR UPDATE USING (public.is_admin());

-- PRODUCTS (only verified artisans' published approved products are public)
CREATE POLICY "products_public_read" ON public.products
  FOR SELECT USING (
    (is_published = TRUE AND moderation_status = 'approved')
    OR artisan_id = public.current_artisan_id()
    OR public.is_admin()
  );
CREATE POLICY "products_verified_artisan_insert" ON public.products
  FOR INSERT WITH CHECK (
    artisan_id = public.current_artisan_id()
    AND EXISTS (
      SELECT 1 FROM public.artisan_profiles ap
      WHERE ap.id = artisan_id AND ap.verification_status = 'verified'
    )
  );
CREATE POLICY "products_owner_or_admin_update" ON public.products
  FOR UPDATE USING (artisan_id = public.current_artisan_id() OR public.is_admin())
  WITH CHECK (artisan_id = public.current_artisan_id() OR public.is_admin());
CREATE POLICY "products_owner_or_admin_delete" ON public.products
  FOR DELETE USING (artisan_id = public.current_artisan_id() OR public.is_admin());

-- PRODUCT IMAGES
CREATE POLICY "product_images_read" ON public.product_images
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_id
        AND ((p.is_published = TRUE AND p.moderation_status = 'approved') OR p.artisan_id = public.current_artisan_id() OR public.is_admin())
    )
  );
CREATE POLICY "product_images_owner_write" ON public.product_images
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND (p.artisan_id = public.current_artisan_id() OR public.is_admin()))
  );

-- PRODUCT REPORTS
CREATE POLICY "product_reports_create" ON public.product_reports
  FOR INSERT WITH CHECK (reporter_id = auth.uid());
CREATE POLICY "product_reports_admin_read" ON public.product_reports
  FOR SELECT USING (public.is_admin() OR reporter_id = auth.uid());

-- CARTS & CART ITEMS
CREATE POLICY "carts_owner_all" ON public.carts
  FOR ALL USING (customer_id = auth.uid()) WITH CHECK (customer_id = auth.uid());
CREATE POLICY "cart_items_owner_all" ON public.cart_items
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_id AND c.customer_id = auth.uid())
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_id AND c.customer_id = auth.uid())
  );

-- WISHLISTS & WISHLIST ITEMS
CREATE POLICY "wishlists_owner_all" ON public.wishlists
  FOR ALL USING (customer_id = auth.uid()) WITH CHECK (customer_id = auth.uid());
CREATE POLICY "wishlist_items_owner_all" ON public.wishlist_items
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.wishlists w WHERE w.id = wishlist_id AND w.customer_id = auth.uid())
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.wishlists w WHERE w.id = wishlist_id AND w.customer_id = auth.uid())
  );

-- ADDRESSES
CREATE POLICY "addresses_owner_all" ON public.addresses
  FOR ALL USING (customer_id = auth.uid()) WITH CHECK (customer_id = auth.uid());

-- ORDERS & ORDER ITEMS
CREATE POLICY "orders_customer_artisan_admin_read" ON public.orders
  FOR SELECT USING (
    customer_id = auth.uid()
    OR public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.order_items oi
      WHERE oi.order_id = orders.id AND oi.artisan_id = public.current_artisan_id()
    )
  );
CREATE POLICY "orders_customer_insert" ON public.orders
  FOR INSERT WITH CHECK (customer_id = auth.uid());
CREATE POLICY "orders_customer_cancel_or_admin" ON public.orders
  FOR UPDATE USING (customer_id = auth.uid() OR public.is_admin());

CREATE POLICY "order_items_read" ON public.order_items
  FOR SELECT USING (
    artisan_id = public.current_artisan_id()
    OR public.is_admin()
    OR EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.customer_id = auth.uid())
  );
CREATE POLICY "order_items_artisan_fulfil" ON public.order_items
  FOR UPDATE USING (artisan_id = public.current_artisan_id() OR public.is_admin());

-- PAYMENTS
CREATE POLICY "payments_owner_or_admin_read" ON public.payments
  FOR SELECT USING (customer_id = auth.uid() OR public.is_admin());

-- REVIEWS (Verified delivered purchase enforced)
CREATE POLICY "reviews_public_read" ON public.reviews
  FOR SELECT USING (moderation_status = 'active' OR customer_id = auth.uid() OR public.is_admin());
CREATE POLICY "reviews_verified_buyer_insert" ON public.reviews
  FOR INSERT WITH CHECK (
    customer_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.orders o
      JOIN public.order_items oi ON oi.order_id = o.id
      WHERE o.id = order_id
        AND o.customer_id = auth.uid()
        AND oi.product_id = reviews.product_id
        AND (o.order_status = 'delivered' OR oi.item_status = 'delivered')
    )
  );
CREATE POLICY "reviews_owner_update_delete" ON public.reviews
  FOR UPDATE USING (customer_id = auth.uid() OR public.is_admin());
CREATE POLICY "reviews_owner_delete" ON public.reviews
  FOR DELETE USING (customer_id = auth.uid() OR public.is_admin());

-- ENQUIRIES
CREATE POLICY "enquiries_insert_anyone" ON public.enquiries
  FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "enquiries_artisan_customer_admin_read" ON public.enquiries
  FOR SELECT USING (
    artisan_id = public.current_artisan_id()
    OR customer_id = auth.uid()
    OR public.is_admin()
  );
CREATE POLICY "enquiries_artisan_reply" ON public.enquiries
  FOR UPDATE USING (artisan_id = public.current_artisan_id() OR public.is_admin());
