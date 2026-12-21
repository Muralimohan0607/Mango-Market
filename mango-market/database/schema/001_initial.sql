-- Mango Market starter schema. Apply in a migration-managed database.
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(150) NOT NULL,
  phone VARCHAR(20) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE,
  password_hash TEXT,
  preferred_language VARCHAR(15) NOT NULL DEFAULT 'en',
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE user_roles (
  user_id UUID NOT NULL REFERENCES users(id),
  role VARCHAR(30) NOT NULL CHECK (role IN
    ('farmer','buyer','wholesaler','exporter','importer','transporter','admin')),
  PRIMARY KEY (user_id, role)
);

CREATE TABLE farmer_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id),
  farm_name VARCHAR(180),
  state VARCHAR(100),
  district VARCHAR(100),
  address TEXT,
  farm_location GEOGRAPHY(POINT,4326),
  verification_status VARCHAR(20) NOT NULL DEFAULT 'pending'
);

CREATE TABLE buyer_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id),
  business_name VARCHAR(180),
  buyer_type VARCHAR(40),
  state VARCHAR(100),
  district VARCHAR(100)
);

CREATE TABLE mango_varieties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  origin_state VARCHAR(100),
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE mango_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id UUID NOT NULL REFERENCES users(id),
  variety_id UUID NOT NULL REFERENCES mango_varieties(id),
  title VARCHAR(200) NOT NULL,
  description TEXT,
  quantity_kg NUMERIC(12,2) NOT NULL CHECK (quantity_kg > 0),
  available_quantity_kg NUMERIC(12,2) NOT NULL CHECK (available_quantity_kg >= 0),
  price_per_kg NUMERIC(12,2) NOT NULL CHECK (price_per_kg >= 0),
  grade VARCHAR(30),
  harvest_date DATE,
  available_until DATE,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE listing_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES mango_listings(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE markets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  external_code VARCHAR(100),
  name VARCHAR(200) NOT NULL,
  state VARCHAR(100),
  district VARCHAR(100),
  location GEOGRAPHY(POINT,4326)
);

CREATE TABLE market_prices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  market_id UUID NOT NULL REFERENCES markets(id),
  variety_id UUID REFERENCES mango_varieties(id),
  min_price NUMERIC(12,2),
  max_price NUMERIC(12,2),
  modal_price NUMERIC(12,2),
  currency CHAR(3) NOT NULL DEFAULT 'INR',
  unit VARCHAR(30) NOT NULL DEFAULT 'quintal',
  source VARCHAR(120) NOT NULL,
  observed_at TIMESTAMPTZ NOT NULL,
  ingested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (min_price IS NULL OR min_price >= 0),
  CHECK (max_price IS NULL OR max_price >= 0),
  CHECK (modal_price IS NULL OR modal_price >= 0)
);

CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id UUID NOT NULL REFERENCES users(id),
  seller_id UUID NOT NULL REFERENCES users(id),
  total_amount NUMERIC(14,2) NOT NULL CHECK (total_amount >= 0),
  currency CHAR(3) NOT NULL DEFAULT 'INR',
  status VARCHAR(30) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id),
  listing_id UUID NOT NULL REFERENCES mango_listings(id),
  quantity_kg NUMERIC(12,2) NOT NULL CHECK (quantity_kg > 0),
  unit_price NUMERIC(12,2) NOT NULL CHECK (unit_price >= 0),
  line_total NUMERIC(14,2) NOT NULL CHECK (line_total >= 0)
);

CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id),
  amount NUMERIC(14,2) NOT NULL CHECK (amount >= 0),
  currency CHAR(3) NOT NULL DEFAULT 'INR',
  gateway_reference VARCHAR(200),
  payment_status VARCHAR(30) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE transporters (
  user_id UUID PRIMARY KEY REFERENCES users(id),
  company_name VARCHAR(180),
  verification_status VARCHAR(20) NOT NULL DEFAULT 'pending'
);

CREATE TABLE vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transporter_id UUID NOT NULL REFERENCES transporters(user_id),
  vehicle_number VARCHAR(30) NOT NULL UNIQUE,
  vehicle_type VARCHAR(50) NOT NULL,
  capacity_kg NUMERIC(12,2),
  refrigerated BOOLEAN NOT NULL DEFAULT FALSE,
  is_available BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE transport_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id),
  transporter_id UUID NOT NULL REFERENCES transporters(user_id),
  vehicle_id UUID REFERENCES vehicles(id),
  pickup_address TEXT NOT NULL,
  destination_address TEXT NOT NULL,
  quoted_amount NUMERIC(14,2),
  status VARCHAR(30) NOT NULL DEFAULT 'requested',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE shipments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL UNIQUE REFERENCES transport_bookings(id),
  tracking_status VARCHAR(30) NOT NULL DEFAULT 'pending',
  estimated_delivery TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ
);

CREATE TABLE shipment_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id UUID NOT NULL REFERENCES shipments(id),
  latitude NUMERIC(10,7),
  longitude NUMERIC(10,7),
  status VARCHAR(50),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_listings_variety_status ON mango_listings(variety_id,status);
CREATE INDEX idx_market_prices_observed ON market_prices(observed_at DESC);
CREATE INDEX idx_markets_location ON markets USING GIST(location);
CREATE INDEX idx_farmer_location ON farmer_profiles USING GIST(farm_location);
