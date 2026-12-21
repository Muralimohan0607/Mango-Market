-- Forward migration 003: FastAPI backend parity, RBAC hardening, inventory ledger,
-- cart/checkout, idempotent payments, and triggers.
-- Apply AFTER 001_initial.sql and 002_advanced_features.sql.
-- Does NOT drop or mutate existing user data.

-- 1. Reusable updated_at trigger function
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 2. Expand role constraint to support seller, retailer, storage_operator, inspector
ALTER TABLE user_roles DROP CONSTRAINT IF EXISTS user_roles_role_check;
ALTER TABLE user_roles ADD CONSTRAINT user_roles_role_check
  CHECK (role IN (
    'farmer', 'buyer', 'seller', 'wholesaler', 'retailer',
    'exporter', 'importer', 'transporter', 'storage_operator',
    'inspector', 'admin'
  ));

-- 3. Rotating refresh tokens for secure session management (store hashed token only)
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash VARCHAR(128) NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  user_agent TEXT,
  ip_address INET
);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user ON refresh_tokens(user_id, revoked_at);

-- 4. Product categories (Fresh Table, Export, Organic, Processing/Pulp, Gift Box)
CREATE TABLE IF NOT EXISTS product_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(80) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL UNIQUE,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Enrich mango_varieties with origin/taste metadata
ALTER TABLE mango_varieties
  ADD COLUMN IF NOT EXISTS slug VARCHAR(100) UNIQUE,
  ADD COLUMN IF NOT EXISTS season_window VARCHAR(100),
  ADD COLUMN IF NOT EXISTS flavour_profile VARCHAR(255);

-- 6. Enrich seller/farmer profiles for directory & KYC workflows
ALTER TABLE farmer_profiles
  ADD COLUMN IF NOT EXISTS business_type VARCHAR(40) NOT NULL DEFAULT 'farmer',
  ADD COLUMN IF NOT EXISTS bio TEXT,
  ADD COLUMN IF NOT EXISTS certifications JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS specialties JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS response_time VARCHAR(50),
  ADD COLUMN IF NOT EXISTS acres_or_capacity VARCHAR(120),
  ADD COLUMN IF NOT EXISTS image_url TEXT,
  ADD COLUMN IF NOT EXISTS since_year INT,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- 7. Enrich mango_listings with category, origin, MOQ, badges & integrity constraints
ALTER TABLE mango_listings
  ADD COLUMN IF NOT EXISTS category_id UUID REFERENCES product_categories(id),
  ADD COLUMN IF NOT EXISTS state VARCHAR(100),
  ADD COLUMN IF NOT EXISTS district VARCHAR(100),
  ADD COLUMN IF NOT EXISTS original_price_per_kg NUMERIC(12,2),
  ADD COLUMN IF NOT EXISTS min_order_kg NUMERIC(12,2) NOT NULL DEFAULT 5 CHECK (min_order_kg > 0),
  ADD COLUMN IF NOT EXISTS packaging VARCHAR(180),
  ADD COLUMN IF NOT EXISTS is_organic BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS gi_tagged BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS export_ready BOOLEAN NOT NULL DEFAULT FALSE;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_listings_available_lte_qty'
  ) THEN
    ALTER TABLE mango_listings
      ADD CONSTRAINT chk_listings_available_lte_qty CHECK (available_quantity_kg <= quantity_kg);
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_listings_status'
  ) THEN
    ALTER TABLE mango_listings
      ADD CONSTRAINT chk_listings_status CHECK (status IN ('active', 'pending', 'paused', 'sold_out', 'archived'));
  END IF;
END $$;

-- 8. Inventory movement ledger (full stock audit trail)
CREATE TABLE IF NOT EXISTS inventory_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES mango_listings(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES users(id),
  movement_type VARCHAR(30) NOT NULL CHECK (
    movement_type IN ('initial', 'restock', 'reservation', 'release', 'sale', 'adjustment', 'spoilage')
  ),
  quantity_delta_kg NUMERIC(12,2) NOT NULL,
  balance_after_kg NUMERIC(12,2) NOT NULL CHECK (balance_after_kg >= 0),
  reference_order_id UUID REFERENCES orders(id),
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_inv_movements_listing ON inventory_movements(listing_id, created_at DESC);

-- 9. Enrich quality_inspections with Brix and average fruit weight
ALTER TABLE quality_inspections
  ADD COLUMN IF NOT EXISTS brix_level NUMERIC(4,1),
  ADD COLUMN IF NOT EXISTS avg_weight_grams VARCHAR(50),
  ADD COLUMN IF NOT EXISTS defects_pct NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (defects_pct >= 0 AND defects_pct <= 100);

-- 10. Shopping cart items (persistent per user)
CREATE TABLE IF NOT EXISTS cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  listing_id UUID NOT NULL REFERENCES mango_listings(id) ON DELETE CASCADE,
  quantity_kg NUMERIC(12,2) NOT NULL CHECK (quantity_kg > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, listing_id)
);

-- 11. Enrich orders for multi-seller checkout, shipping & payment state
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS order_number VARCHAR(40) UNIQUE,
  ADD COLUMN IF NOT EXISTS subtotal NUMERIC(14,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS shipping_fee NUMERIC(14,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS discount_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS payment_method VARCHAR(50),
  ADD COLUMN IF NOT EXISTS payment_status VARCHAR(30) NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS shipping_address TEXT,
  ADD COLUMN IF NOT EXISTS notes TEXT;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_orders_status'
  ) THEN
    ALTER TABLE orders
      ADD CONSTRAINT chk_orders_status CHECK (
        status IN ('pending', 'confirmed', 'packed', 'dispatched', 'in_transit', 'delivered', 'cancelled')
      );
  END IF;
END $$;

-- 12. Enrich payments for idempotent transaction records & webhook safety
ALTER TABLE payments
  ADD COLUMN IF NOT EXISTS provider VARCHAR(50) NOT NULL DEFAULT 'manual_demo',
  ADD COLUMN IF NOT EXISTS idempotency_key VARCHAR(128) UNIQUE,
  ADD COLUMN IF NOT EXISTS webhook_event_id VARCHAR(128) UNIQUE,
  ADD COLUMN IF NOT EXISTS metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS paid_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- 13. Enrich shipments & transport_bookings for direct order tracking without requiring a separate transporter row
ALTER TABLE shipments
  ALTER COLUMN booking_id DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS order_id UUID UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS carrier_name VARCHAR(150),
  ADD COLUMN IF NOT EXISTS vehicle_number VARCHAR(50),
  ADD COLUMN IF NOT EXISTS tracking_note TEXT,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- 14. In-app notifications table (002 only created notification_preferences)
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  category VARCHAR(30) NOT NULL DEFAULT 'system' CHECK (category IN ('order', 'bid', 'price_alert', 'message', 'system')),
  href TEXT,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read, created_at DESC);

-- 15. Prevent duplicate mandi observations on repeated feed ingestion
CREATE UNIQUE INDEX IF NOT EXISTS uq_market_price_observation
  ON market_prices(market_id, variety_id, source, unit, observed_at);

-- 16. Helpful foreign-key & query indexes
CREATE INDEX IF NOT EXISTS idx_orders_buyer ON orders(buyer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_seller ON orders(seller_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_listings_farmer ON mango_listings(farmer_id, status);
CREATE INDEX IF NOT EXISTS idx_listings_state_grade ON mango_listings(state, grade, status);
CREATE INDEX IF NOT EXISTS idx_payments_order ON payments(order_id);
CREATE INDEX IF NOT EXISTS idx_disputes_order ON disputes(order_id, status);

-- 17. Attach updated_at triggers
DROP TRIGGER IF EXISTS trg_users_updated_at ON users;
CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_listings_updated_at ON mango_listings;
CREATE TRIGGER trg_listings_updated_at BEFORE UPDATE ON mango_listings
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_orders_updated_at ON orders;
CREATE TRIGGER trg_orders_updated_at BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_payments_updated_at ON payments;
CREATE TRIGGER trg_payments_updated_at BEFORE UPDATE ON payments
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_cart_items_updated_at ON cart_items;
CREATE TRIGGER trg_cart_items_updated_at BEFORE UPDATE ON cart_items
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
