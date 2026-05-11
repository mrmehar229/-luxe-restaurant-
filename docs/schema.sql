-- ============================================================
-- LUXE RESTAURANT — COMPLETE SUPABASE SQL SCHEMA
-- Run this in your Supabase SQL Editor
-- ============================================================

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── ENUMS ────────────────────────────────────────────────────
CREATE TYPE order_status AS ENUM (
  'pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'
);

CREATE TYPE user_role AS ENUM ('customer', 'staff', 'admin', 'super_admin');

CREATE TYPE payment_method AS ENUM ('cash_on_delivery', 'card', 'online');

CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'failed', 'refunded');

CREATE TYPE offer_type AS ENUM ('percentage', 'fixed', 'bogo', 'free_delivery');

-- ─── PROFILES (extends Supabase auth.users) ──────────────────
CREATE TABLE public.profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name     TEXT,
  phone         TEXT UNIQUE,
  avatar_url    TEXT,
  role          user_role DEFAULT 'customer',
  is_active     BOOLEAN DEFAULT true,
  total_orders  INTEGER DEFAULT 0,
  total_spent   NUMERIC(12,2) DEFAULT 0,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─── CATEGORIES ───────────────────────────────────────────────
CREATE TABLE public.categories (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL,
  slug        TEXT UNIQUE NOT NULL,
  description TEXT,
  image_url   TEXT,
  emoji       TEXT DEFAULT '🍽️',
  sort_order  INTEGER DEFAULT 0,
  is_active   BOOLEAN DEFAULT true,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─── PRODUCTS ─────────────────────────────────────────────────
CREATE TABLE public.products (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id       UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  name              TEXT NOT NULL,
  slug              TEXT UNIQUE NOT NULL,
  description       TEXT,
  short_description TEXT,
  price             NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  original_price    NUMERIC(10,2),
  image_url         TEXT,
  images            TEXT[] DEFAULT '{}',
  ingredients       TEXT[] DEFAULT '{}',
  allergens         TEXT[] DEFAULT '{}',
  nutrition_info    JSONB DEFAULT '{}',
  customizations    JSONB DEFAULT '[]',
  -- e.g. [{"name":"Size","options":["Small","Medium","Large"],"required":true}]
  is_featured       BOOLEAN DEFAULT false,
  is_popular        BOOLEAN DEFAULT false,
  is_new            BOOLEAN DEFAULT false,
  is_vegetarian     BOOLEAN DEFAULT false,
  is_vegan          BOOLEAN DEFAULT false,
  is_spicy          BOOLEAN DEFAULT false,
  spice_level       INTEGER DEFAULT 0 CHECK (spice_level BETWEEN 0 AND 5),
  prep_time_min     INTEGER DEFAULT 20,
  calories          INTEGER,
  rating            NUMERIC(3,2) DEFAULT 0 CHECK (rating BETWEEN 0 AND 5),
  review_count      INTEGER DEFAULT 0,
  stock_count       INTEGER,
  is_available      BOOLEAN DEFAULT true,
  sort_order        INTEGER DEFAULT 0,
  meta_title        TEXT,
  meta_description  TEXT,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

-- ─── PRODUCT REVIEWS ──────────────────────────────────────────
CREATE TABLE public.reviews (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id  UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  user_id     UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  guest_name  TEXT,
  rating      INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment     TEXT,
  is_approved BOOLEAN DEFAULT false,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─── OFFERS / COUPONS ─────────────────────────────────────────
CREATE TABLE public.offers (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title               TEXT NOT NULL,
  description         TEXT,
  code                TEXT UNIQUE,
  type                offer_type NOT NULL DEFAULT 'percentage',
  value               NUMERIC(10,2) NOT NULL,
  min_order_amount    NUMERIC(10,2) DEFAULT 0,
  max_discount_amount NUMERIC(10,2),
  image_url           TEXT,
  is_active           BOOLEAN DEFAULT true,
  usage_limit         INTEGER,
  usage_count         INTEGER DEFAULT 0,
  applicable_products UUID[] DEFAULT '{}',
  applicable_categories UUID[] DEFAULT '{}',
  starts_at           TIMESTAMPTZ DEFAULT NOW(),
  expires_at          TIMESTAMPTZ,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

-- ─── ADDRESSES ────────────────────────────────────────────────
CREATE TABLE public.addresses (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  label        TEXT DEFAULT 'Home',
  full_address TEXT NOT NULL,
  area         TEXT,
  city         TEXT DEFAULT 'Islamabad',
  landmark     TEXT,
  latitude     NUMERIC(10,7),
  longitude    NUMERIC(10,7),
  is_default   BOOLEAN DEFAULT false,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ─── ORDERS ───────────────────────────────────────────────────
CREATE TABLE public.orders (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number     TEXT UNIQUE NOT NULL,
  user_id          UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  -- Guest checkout fields
  guest_name       TEXT,
  guest_phone      TEXT,
  guest_email      TEXT,
  -- Delivery info
  delivery_address TEXT NOT NULL,
  delivery_area    TEXT,
  delivery_city    TEXT DEFAULT 'Islamabad',
  latitude         NUMERIC(10,7),
  longitude        NUMERIC(10,7),
  maps_link        TEXT,
  -- Order details
  items            JSONB NOT NULL DEFAULT '[]',
  -- [{"product_id":"...", "name":"...", "price":..., "qty":..., "customizations":{...}, "subtotal":...}]
  subtotal         NUMERIC(12,2) NOT NULL,
  delivery_fee     NUMERIC(8,2) DEFAULT 0,
  discount_amount  NUMERIC(8,2) DEFAULT 0,
  tax_amount       NUMERIC(8,2) DEFAULT 0,
  total            NUMERIC(12,2) NOT NULL,
  -- Status
  status           order_status DEFAULT 'pending',
  payment_method   payment_method DEFAULT 'cash_on_delivery',
  payment_status   payment_status DEFAULT 'pending',
  -- Coupon
  coupon_code      TEXT,
  offer_id         UUID REFERENCES public.offers(id),
  -- Notes
  customer_notes   TEXT,
  kitchen_notes    TEXT,
  -- Timestamps
  estimated_time   INTEGER DEFAULT 45,
  confirmed_at     TIMESTAMPTZ,
  prepared_at      TIMESTAMPTZ,
  dispatched_at    TIMESTAMPTZ,
  delivered_at     TIMESTAMPTZ,
  cancelled_at     TIMESTAMPTZ,
  cancellation_reason TEXT,
  -- WhatsApp
  whatsapp_sent    BOOLEAN DEFAULT false,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ─── ORDER STATUS HISTORY ─────────────────────────────────────
CREATE TABLE public.order_status_history (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id   UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  status     order_status NOT NULL,
  note       TEXT,
  changed_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── NEWSLETTER SUBSCRIBERS ───────────────────────────────────
CREATE TABLE public.newsletter_subscribers (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email      TEXT UNIQUE NOT NULL,
  is_active  BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── CONTACT MESSAGES ─────────────────────────────────────────
CREATE TABLE public.contact_messages (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name       TEXT NOT NULL,
  email      TEXT NOT NULL,
  phone      TEXT,
  subject    TEXT,
  message    TEXT NOT NULL,
  is_read    BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── SITE SETTINGS ────────────────────────────────────────────
CREATE TABLE public.settings (
  key        TEXT PRIMARY KEY,
  value      JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── FUNCTIONS ────────────────────────────────────────────────

-- Auto-update updated_at columns
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$;

-- Generate order number: LB-YYYYMMDD-XXXX
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TEXT LANGUAGE plpgsql AS $$
DECLARE
  date_part TEXT := TO_CHAR(NOW(), 'YYYYMMDD');
  seq_num   TEXT;
BEGIN
  SELECT LPAD(COUNT(*)::TEXT + 1, 4, '0')
  INTO seq_num
  FROM public.orders
  WHERE created_at::DATE = NOW()::DATE;
  RETURN 'LB-' || date_part || '-' || seq_num;
END;
$$;

-- Update product rating on review insert/update
CREATE OR REPLACE FUNCTION update_product_rating()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  UPDATE public.products
  SET
    rating = (SELECT AVG(rating) FROM public.reviews WHERE product_id = NEW.product_id AND is_approved = true),
    review_count = (SELECT COUNT(*) FROM public.reviews WHERE product_id = NEW.product_id AND is_approved = true)
  WHERE id = NEW.product_id;
  RETURN NEW;
END;
$$;

-- Update profile stats on order delivery
CREATE OR REPLACE FUNCTION update_profile_stats()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.status = 'delivered' AND OLD.status != 'delivered' THEN
    UPDATE public.profiles
    SET total_orders = total_orders + 1,
        total_spent  = total_spent + NEW.total
    WHERE id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$;

-- Create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name', 'customer')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

-- ─── TRIGGERS ─────────────────────────────────────────────────
CREATE TRIGGER trg_profiles_updated_at     BEFORE UPDATE ON public.profiles     FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_categories_updated_at   BEFORE UPDATE ON public.categories   FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_products_updated_at     BEFORE UPDATE ON public.products     FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_orders_updated_at       BEFORE UPDATE ON public.orders       FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_offers_updated_at       BEFORE UPDATE ON public.offers       FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_product_rating          AFTER INSERT OR UPDATE ON public.reviews FOR EACH ROW EXECUTE FUNCTION update_product_rating();
CREATE TRIGGER trg_profile_stats           AFTER UPDATE ON public.orders        FOR EACH ROW EXECUTE FUNCTION update_profile_stats();
CREATE TRIGGER trg_new_user               AFTER INSERT ON auth.users            FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ─── INDEXES ──────────────────────────────────────────────────
CREATE INDEX idx_products_category    ON public.products(category_id);
CREATE INDEX idx_products_is_featured ON public.products(is_featured) WHERE is_featured = true;
CREATE INDEX idx_products_is_popular  ON public.products(is_popular) WHERE is_popular = true;
CREATE INDEX idx_products_available   ON public.products(is_available);
CREATE INDEX idx_products_slug        ON public.products(slug);
CREATE INDEX idx_orders_user          ON public.orders(user_id);
CREATE INDEX idx_orders_status        ON public.orders(status);
CREATE INDEX idx_orders_created       ON public.orders(created_at DESC);
CREATE INDEX idx_orders_number        ON public.orders(order_number);
CREATE INDEX idx_reviews_product      ON public.reviews(product_id);

-- ─── ROW LEVEL SECURITY ───────────────────────────────────────
ALTER TABLE public.profiles              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offers                ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders                ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_status_history  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings              ENABLE ROW LEVEL SECURITY;

-- Helper: is current user an admin?
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
  );
$$;

-- PROFILES policies
CREATE POLICY "Users can view own profile"   ON public.profiles FOR SELECT USING (auth.uid() = id OR is_admin());
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can view all profiles" ON public.profiles FOR ALL USING (is_admin());

-- CATEGORIES policies (public read)
CREATE POLICY "Anyone can view active categories" ON public.categories FOR SELECT USING (is_active = true OR is_admin());
CREATE POLICY "Admins manage categories"          ON public.categories FOR ALL USING (is_admin());

-- PRODUCTS policies (public read)
CREATE POLICY "Anyone can view available products" ON public.products FOR SELECT USING (is_available = true OR is_admin());
CREATE POLICY "Admins manage products"             ON public.products FOR ALL USING (is_admin());

-- REVIEWS policies
CREATE POLICY "Anyone can view approved reviews" ON public.reviews FOR SELECT USING (is_approved = true OR is_admin());
CREATE POLICY "Users can add reviews"            ON public.reviews FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Admins manage reviews"            ON public.reviews FOR ALL USING (is_admin());

-- OFFERS policies
CREATE POLICY "Anyone can view active offers" ON public.offers FOR SELECT USING (is_active = true OR is_admin());
CREATE POLICY "Admins manage offers"          ON public.offers FOR ALL USING (is_admin());

-- ADDRESSES policies
CREATE POLICY "Users can manage own addresses" ON public.addresses FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all addresses"  ON public.addresses FOR SELECT USING (is_admin());

-- ORDERS policies
CREATE POLICY "Users can view own orders"    ON public.orders FOR SELECT USING (auth.uid() = user_id OR is_admin());
CREATE POLICY "Anyone can create orders"     ON public.orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update own orders"  ON public.orders FOR UPDATE USING (auth.uid() = user_id AND status = 'pending');
CREATE POLICY "Admins manage all orders"     ON public.orders FOR ALL USING (is_admin());

-- ORDER STATUS HISTORY
CREATE POLICY "Anyone can view order history" ON public.order_status_history FOR SELECT USING (true);
CREATE POLICY "Admins insert status history"  ON public.order_status_history FOR INSERT WITH CHECK (is_admin());

-- NEWSLETTER
CREATE POLICY "Anyone can subscribe" ON public.newsletter_subscribers FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins view subs"     ON public.newsletter_subscribers FOR SELECT USING (is_admin());

-- CONTACT
CREATE POLICY "Anyone can send message"  ON public.contact_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins view messages"     ON public.contact_messages FOR SELECT USING (is_admin());
CREATE POLICY "Admins update messages"   ON public.contact_messages FOR UPDATE USING (is_admin());

-- SETTINGS
CREATE POLICY "Anyone can read settings" ON public.settings FOR SELECT USING (true);
CREATE POLICY "Admins manage settings"   ON public.settings FOR ALL USING (is_admin());

-- ─── STORAGE BUCKETS ──────────────────────────────────────────
INSERT INTO storage.buckets (id, name, public) VALUES
  ('product-images', 'product-images', true),
  ('category-images', 'category-images', true),
  ('offer-banners', 'offer-banners', true),
  ('avatars', 'avatars', true)
ON CONFLICT DO NOTHING;

CREATE POLICY "Public read product images"   ON storage.objects FOR SELECT USING (bucket_id = 'product-images');
CREATE POLICY "Admins upload product images" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'product-images' AND is_admin());
CREATE POLICY "Public read category images"  ON storage.objects FOR SELECT USING (bucket_id = 'category-images');
CREATE POLICY "Public read offer banners"    ON storage.objects FOR SELECT USING (bucket_id = 'offer-banners');
CREATE POLICY "Users upload avatars"         ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'avatars' AND auth.uid() IS NOT NULL);

-- ─── SEED DATA ────────────────────────────────────────────────
INSERT INTO public.categories (name, slug, description, emoji, sort_order) VALUES
  ('Starters',         'starters',         'Begin your culinary journey',      '🥗', 1),
  ('Signature Mains',  'signature-mains',  'Our chef''s finest creations',     '🍽️', 2),
  ('Grills & BBQ',     'grills-bbq',       'Flame-kissed perfection',          '🔥', 3),
  ('Pasta & Risotto',  'pasta-risotto',    'Italian-inspired comfort food',    '🍝', 4),
  ('Seafood',          'seafood',          'Fresh from the ocean',             '🦞', 5),
  ('Desserts',         'desserts',         'Sweet endings',                    '🍰', 6),
  ('Beverages',        'beverages',        'Crafted drinks & cocktails',       '🍹', 7),
  ('Deals & Combos',   'deals-combos',     'Best value bundles',               '💫', 8);

INSERT INTO public.settings (key, value) VALUES
  ('delivery_fee',         '{"default": 150, "free_above": 2000}'),
  ('tax_rate',             '{"percentage": 0}'),
  ('estimated_delivery',   '{"min": 30, "max": 60}'),
  ('restaurant_open',      '{"mon":"12:00-23:00","tue":"12:00-23:00","wed":"12:00-23:00","thu":"12:00-23:00","fri":"12:00-00:00","sat":"12:00-00:00","sun":"12:00-23:00"}'),
  ('social_links',         '{"instagram":"https://instagram.com/luxebistro","facebook":"https://facebook.com/luxebistro","twitter":"https://twitter.com/luxebistro"}'),
  ('featured_banner',      '{"enabled":true,"text":"Free delivery on orders above ₨2,000!","link":"/menu"}');

-- ─── REALTIME ─────────────────────────────────────────────────
ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
ALTER PUBLICATION supabase_realtime ADD TABLE public.order_status_history;
ALTER PUBLICATION supabase_realtime ADD TABLE public.products;

-- Done ✓
SELECT 'Schema created successfully 🚀' AS status;
