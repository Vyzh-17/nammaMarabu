-- ArtisanConnect Initial Schema Migration (Supabase PostgreSQL + PostGIS)
-- Run in Supabase SQL Editor or via `supabase db push`

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- Shared updated_at trigger function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. PROFILES (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'artisan', 'admin')),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT DEFAULT '',
  avatar_url TEXT DEFAULT '',
  preferred_language TEXT NOT NULL DEFAULT 'en',
  account_status TEXT NOT NULL DEFAULT 'active' CHECK (account_status IN ('active', 'suspended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_status ON public.profiles(account_status);

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Auto-create profile when Supabase Auth user registers
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, role, full_name, email, phone, preferred_language)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'role', 'customer'),
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    COALESCE(NEW.raw_user_meta_data->>'preferred_language', 'en')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 2. CATEGORIES
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_categories_updated_at ON public.categories;
CREATE TRIGGER trg_categories_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. ARTISAN PROFILES (with PostGIS location)
CREATE TABLE IF NOT EXISTS public.artisan_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  craft_specialization TEXT NOT NULL,
  years_of_experience INT NOT NULL DEFAULT 1 CHECK (years_of_experience >= 0),
  generations_in_craft INT NOT NULL DEFAULT 1 CHECK (generations_in_craft >= 1),
  bio TEXT DEFAULT '',
  story_how_learned TEXT DEFAULT '',
  story_family_history TEXT DEFAULT '',
  story_traditional_techniques TEXT DEFAULT '',
  story_cultural_significance TEXT DEFAULT '',
  story_personal_journey TEXT DEFAULT '',
  story_challenges TEXT DEFAULT '',
  village TEXT DEFAULT '',
  town TEXT DEFAULT '',
  district TEXT NOT NULL,
  state TEXT NOT NULL,
  pincode TEXT DEFAULT '',
  workshop_address TEXT DEFAULT '',
  is_location_public BOOLEAN NOT NULL DEFAULT FALSE,
  visiting_hours TEXT DEFAULT '10:00 AM - 5:00 PM (Mon-Sat)',
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  location_point GEOGRAPHY(Point, 4326),
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
  average_rating NUMERIC(3,2) NOT NULL DEFAULT 0.00,
  total_reviews INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_artisan_profiles_user ON public.artisan_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_artisan_profiles_verification ON public.artisan_profiles(verification_status);
CREATE INDEX IF NOT EXISTS idx_artisan_profiles_location_txt ON public.artisan_profiles(state, district);
CREATE INDEX IF NOT EXISTS idx_artisan_profiles_geog ON public.artisan_profiles USING GIST (location_point);

-- Keep PostGIS geography synchronized with lat/lng
CREATE OR REPLACE FUNCTION public.sync_artisan_location_point()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.latitude IS NOT NULL AND NEW.longitude IS NOT NULL THEN
    NEW.location_point = ST_SetSRID(ST_MakePoint(NEW.longitude, NEW.latitude), 4326)::geography;
  ELSE
    NEW.location_point = NULL;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_artisan_location_point ON public.artisan_profiles;
CREATE TRIGGER trg_artisan_location_point
  BEFORE INSERT OR UPDATE OF latitude, longitude ON public.artisan_profiles
  FOR EACH ROW EXECUTE FUNCTION public.sync_artisan_location_point();

DROP TRIGGER IF EXISTS trg_artisan_profiles_updated_at ON public.artisan_profiles;
CREATE TRIGGER trg_artisan_profiles_updated_at
  BEFORE UPDATE ON public.artisan_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- PostGIS RPC for Nearby Verified Artisans
CREATE OR REPLACE FUNCTION public.nearby_artisans(
  search_lat DOUBLE PRECISION,
  search_lng DOUBLE PRECISION,
  radius_km DOUBLE PRECISION DEFAULT 300,
  craft_filter TEXT DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  user_id UUID,
  full_name TEXT,
  avatar_url TEXT,
  preferred_language TEXT,
  craft_specialization TEXT,
  years_of_experience INT,
  village TEXT,
  town TEXT,
  district TEXT,
  state TEXT,
  workshop_address TEXT,
  is_location_public BOOLEAN,
  visiting_hours TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  verification_status TEXT,
  average_rating NUMERIC,
  distance_km DOUBLE PRECISION
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    ap.id,
    ap.user_id,
    p.full_name,
    p.avatar_url,
    p.preferred_language,
    ap.craft_specialization,
    ap.years_of_experience,
    ap.village,
    ap.town,
    ap.district,
    ap.state,
    CASE WHEN ap.is_location_public THEN ap.workshop_address ELSE '' END AS workshop_address,
    ap.is_location_public,
    ap.visiting_hours,
    ap.latitude,
    ap.longitude,
    ap.verification_status,
    ap.average_rating,
    ROUND((ST_Distance(ap.location_point, ST_SetSRID(ST_MakePoint(search_lng, search_lat), 4326)::geography) / 1000.0)::numeric, 1)::DOUBLE PRECISION AS distance_km
  FROM public.artisan_profiles ap
  JOIN public.profiles p ON p.id = ap.user_id
  WHERE ap.verification_status = 'verified'
    AND p.account_status = 'active'
    AND ap.location_point IS NOT NULL
    AND ST_DWithin(
      ap.location_point,
      ST_SetSRID(ST_MakePoint(search_lng, search_lat), 4326)::geography,
      radius_km * 1000.0
    )
    AND (craft_filter IS NULL OR craft_filter = '' OR craft_filter = 'All' OR ap.craft_specialization ILIKE '%' || craft_filter || '%')
  ORDER BY distance_km ASC;
END;
$$ LANGUAGE plpgsql STABLE;

-- 4. ARTISAN VERIFICATIONS (Existing government card submissions; never stores unnecessary raw full IDs publicly)
CREATE TABLE IF NOT EXISTS public.artisan_verifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  artisan_id UUID NOT NULL REFERENCES public.artisan_profiles(id) ON DELETE CASCADE,
  card_scheme TEXT NOT NULL CHECK (card_scheme IN ('PAHCHAN', 'PEHCHAN', 'INDIA_HANDLOOM', 'KVIC', 'STATE_ARTISAN_CARD', 'OTHER')),
  card_number_masked TEXT NOT NULL,
  card_number_hash TEXT NOT NULL,
  issuing_authority TEXT DEFAULT '',
  document_url TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'rejected')),
  admin_notes TEXT DEFAULT '',
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_verifications_artisan ON public.artisan_verifications(artisan_id);
CREATE INDEX IF NOT EXISTS idx_verifications_status ON public.artisan_verifications(status);

DROP TRIGGER IF EXISTS trg_verifications_updated_at ON public.artisan_verifications;
CREATE TRIGGER trg_verifications_updated_at
  BEFORE UPDATE ON public.artisan_verifications
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. PRODUCTS (Preserves original native language + reviewed English translation)
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  artisan_id UUID NOT NULL REFERENCES public.artisan_profiles(id) ON DELETE CASCADE,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  original_language TEXT NOT NULL DEFAULT 'en',
  original_name TEXT NOT NULL,
  original_description TEXT NOT NULL,
  translated_name TEXT NOT NULL,
  translated_description TEXT NOT NULL,
  translation_reviewed BOOLEAN NOT NULL DEFAULT FALSE,
  translation_provider TEXT DEFAULT 'artisanconnect-nlp',
  price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  stock_quantity INT NOT NULL DEFAULT 1 CHECK (stock_quantity >= 0),
  dimensions TEXT DEFAULT '',
  material TEXT DEFAULT '',
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  moderation_status TEXT NOT NULL DEFAULT 'approved' CHECK (moderation_status IN ('pending', 'approved', 'rejected')),
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  average_rating NUMERIC(3,2) NOT NULL DEFAULT 0.00,
  review_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_artisan ON public.products(artisan_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_published ON public.products(is_published, is_available, moderation_status);
CREATE INDEX IF NOT EXISTS idx_products_price ON public.products(price);

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 6. PRODUCT IMAGES
CREATE TABLE IF NOT EXISTS public.product_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_product_images_product ON public.product_images(product_id);

-- 7. PRODUCT REPORTS
CREATE TABLE IF NOT EXISTS public.product_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  reporter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'dismissed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. CARTS & CART ITEMS
CREATE TABLE IF NOT EXISTS public.carts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.cart_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  cart_id UUID NOT NULL REFERENCES public.carts(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  quantity INT NOT NULL DEFAULT 1 CHECK (quantity > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(cart_id, product_id)
);

-- 9. WISHLISTS & WISHLIST ITEMS
CREATE TABLE IF NOT EXISTS public.wishlists (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.wishlist_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  wishlist_id UUID NOT NULL REFERENCES public.wishlists(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(wishlist_id, product_id)
);

-- 10. ADDRESSES
CREATE TABLE IF NOT EXISTS public.addresses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  label TEXT NOT NULL DEFAULT 'Home',
  recipient_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address_line1 TEXT NOT NULL,
  address_line2 TEXT DEFAULT '',
  city TEXT NOT NULL,
  district TEXT DEFAULT '',
  state TEXT NOT NULL,
  pincode TEXT NOT NULL,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_addresses_customer ON public.addresses(customer_id);

-- 11. ORDERS & ORDER ITEMS
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number TEXT NOT NULL UNIQUE,
  customer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  shipping_address JSONB NOT NULL,
  subtotal NUMERIC(10,2) NOT NULL CHECK (subtotal >= 0),
  shipping_charge NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (shipping_charge >= 0),
  total_amount NUMERIC(10,2) NOT NULL CHECK (total_amount >= 0),
  order_status TEXT NOT NULL DEFAULT 'pending' CHECK (order_status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
  cancellation_reason TEXT DEFAULT '',
  refund_status TEXT DEFAULT 'none' CHECK (refund_status IN ('none', 'requested', 'processed', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_customer ON public.orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(order_status, payment_status);

DROP TRIGGER IF EXISTS trg_orders_updated_at ON public.orders;
CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  artisan_id UUID NOT NULL REFERENCES public.artisan_profiles(id) ON DELETE RESTRICT,
  product_name TEXT NOT NULL,
  unit_price NUMERIC(10,2) NOT NULL CHECK (unit_price >= 0),
  quantity INT NOT NULL CHECK (quantity > 0),
  item_status TEXT NOT NULL DEFAULT 'pending' CHECK (item_status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
  tracking_note TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_artisan ON public.order_items(artisan_id);

DROP TRIGGER IF EXISTS trg_order_items_updated_at ON public.order_items;
CREATE TRIGGER trg_order_items_updated_at
  BEFORE UPDATE ON public.order_items
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 12. PAYMENTS (Razorpay records)
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  razorpay_order_id TEXT NOT NULL,
  razorpay_payment_id TEXT DEFAULT '',
  razorpay_signature TEXT DEFAULT '',
  amount NUMERIC(10,2) NOT NULL CHECK (amount >= 0),
  currency TEXT NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL DEFAULT 'created' CHECK (status IN ('created', 'captured', 'failed', 'refunded')),
  raw_payload JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payments_order ON public.payments(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_rzp_order ON public.payments(razorpay_order_id);

DROP TRIGGER IF EXISTS trg_payments_updated_at ON public.payments;
CREATE TRIGGER trg_payments_updated_at
  BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 13. REVIEWS (Verified-purchase reviews only)
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  image_url TEXT DEFAULT '',
  is_verified_purchase BOOLEAN NOT NULL DEFAULT TRUE,
  is_reported BOOLEAN NOT NULL DEFAULT FALSE,
  report_reason TEXT DEFAULT '',
  moderation_status TEXT NOT NULL DEFAULT 'active' CHECK (moderation_status IN ('active', 'removed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(product_id, customer_id)
);

CREATE INDEX IF NOT EXISTS idx_reviews_product ON public.reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_reviews_customer ON public.reviews(customer_id);

DROP TRIGGER IF EXISTS trg_reviews_updated_at ON public.reviews;
CREATE TRIGGER trg_reviews_updated_at
  BEFORE UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Recalculate product & artisan average ratings automatically
CREATE OR REPLACE FUNCTION public.recalculate_ratings()
RETURNS TRIGGER AS $$
DECLARE
  target_product_id UUID;
  target_artisan_id UUID;
BEGIN
  target_product_id := COALESCE(NEW.product_id, OLD.product_id);

  UPDATE public.products p
  SET
    average_rating = COALESCE((
      SELECT ROUND(AVG(r.rating)::numeric, 2)
      FROM public.reviews r
      WHERE r.product_id = target_product_id AND r.moderation_status = 'active'
    ), 0),
    review_count = (
      SELECT COUNT(*)
      FROM public.reviews r
      WHERE r.product_id = target_product_id AND r.moderation_status = 'active'
    )
  WHERE p.id = target_product_id;

  SELECT artisan_id INTO target_artisan_id FROM public.products WHERE id = target_product_id;
  IF target_artisan_id IS NOT NULL THEN
    UPDATE public.artisan_profiles ap
    SET
      average_rating = COALESCE((
        SELECT ROUND(AVG(r.rating)::numeric, 2)
        FROM public.reviews r
        JOIN public.products p ON p.id = r.product_id
        WHERE p.artisan_id = target_artisan_id AND r.moderation_status = 'active'
      ), 0),
      total_reviews = (
        SELECT COUNT(*)
        FROM public.reviews r
        JOIN public.products p ON p.id = r.product_id
        WHERE p.artisan_id = target_artisan_id AND r.moderation_status = 'active'
      )
    WHERE ap.id = target_artisan_id;
  END IF;

  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_reviews_recalc ON public.reviews;
CREATE TRIGGER trg_reviews_recalc
  AFTER INSERT OR UPDATE OR DELETE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.recalculate_ratings();

-- 14. ENQUIRIES
CREATE TABLE IF NOT EXISTS public.enquiries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  artisan_id UUID NOT NULL REFERENCES public.artisan_profiles(id) ON DELETE CASCADE,
  customer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  message_original TEXT NOT NULL,
  message_language TEXT NOT NULL DEFAULT 'en',
  message_translated TEXT DEFAULT '',
  reply_text TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'replied', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_enquiries_artisan ON public.enquiries(artisan_id);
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
-- Supabase Storage Buckets and Policies

INSERT INTO storage.buckets (id, name, public)
VALUES
  ('avatars', 'avatars', true),
  ('product-images', 'product-images', true),
  ('review-images', 'review-images', true),
  ('verification-docs', 'verification-docs', false)
ON CONFLICT (id) DO NOTHING;

-- Public read for public buckets
CREATE POLICY "public_read_avatars" ON storage.objects
  FOR SELECT USING (bucket_id IN ('avatars', 'product-images', 'review-images'));

-- Authenticated users upload into their own user-id folder
CREATE POLICY "authenticated_upload_own_folder" ON storage.objects
  FOR INSERT WITH CHECK (
    auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "authenticated_update_own_folder" ON storage.objects
  FOR UPDATE USING (
    auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "authenticated_delete_own_folder" ON storage.objects
  FOR DELETE USING (
    auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Private verification documents: only owner or admin can view
CREATE POLICY "verification_docs_owner_or_admin_read" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'verification-docs'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.is_admin()
    )
  );
-- Seed initial authentic Indian craft categories

INSERT INTO public.categories (name, slug, description, image_url)
VALUES
  ('Pottery & Terracotta', 'pottery-terracotta', 'Hand-thrown earthenware, matkas, Kulhads, and terracotta lamps', '/uploads/samples/pottery-pot.jpg'),
  ('Handloom Textiles', 'handloom-textiles', 'Tussar silk, Kantha embroidery, Ajrakh block prints, and handwoven sarees', '/uploads/samples/textiles-kantha.jpg'),
  ('Woodcraft & Toys', 'woodcraft-toys', 'Etikoppaka and Channapatna natural-lacquer wooden toys and carvings', '/uploads/samples/woodcraft-etikoppaka.jpg'),
  ('Tribal Jewellery', 'tribal-jewellery', 'Dhokra lost-wax brass jewellery, silver filigree, and beaded ornaments', '/uploads/samples/jewellery-dhokra.jpg'),
  ('Bell Metal & Brass', 'bell-metal-brass', 'Aranmula Kannadi mirrors, Urulis, and temple brassware', '/uploads/samples/metalcraft-aranmula.jpg'),
  ('Bamboo & Cane', 'bamboo-cane', 'Handwoven bamboo baskets, mats, and sustainable cane homeware', '/uploads/samples/bamboo-basket.jpg'),
  ('Folk Art & Paintings', 'folk-art-paintings', 'Madhubani, Warli, Pattachitra, and Molela relief plaques', '/uploads/samples/folkart-molela.jpg')
ON CONFLICT (slug) DO NOTHING;
-- Grant schema, table, sequence, and function privileges to Supabase roles
-- (RLS policies in 002_rls_policies.sql enforce row-level security for anon/authenticated)

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated, service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT EXECUTE ON FUNCTIONS TO anon, authenticated, service_role;
