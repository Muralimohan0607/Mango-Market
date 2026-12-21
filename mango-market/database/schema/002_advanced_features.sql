-- Advanced Mango Market feature pack. Apply after 001_initial.sql.
CREATE TABLE listing_favorites (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  listing_id UUID NOT NULL REFERENCES mango_listings(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), PRIMARY KEY(user_id, listing_id)
);
CREATE TABLE listing_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), listing_id UUID NOT NULL REFERENCES mango_listings(id),
  reviewer_id UUID NOT NULL REFERENCES users(id), seller_id UUID NOT NULL REFERENCES users(id),
  order_id UUID REFERENCES orders(id), rating SMALLINT NOT NULL CHECK(rating BETWEEN 1 AND 5),
  review TEXT, moderation_status VARCHAR(20) NOT NULL DEFAULT 'pending', created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(order_id, reviewer_id)
);
CREATE TABLE price_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  variety_id UUID REFERENCES mango_varieties(id), market_id UUID REFERENCES markets(id),
  target_price NUMERIC(12,2) NOT NULL CHECK(target_price > 0), direction VARCHAR(10) NOT NULL CHECK(direction IN ('above','below')),
  unit VARCHAR(30) NOT NULL DEFAULT 'quintal', is_active BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), listing_id UUID REFERENCES mango_listings(id),
  buyer_id UUID NOT NULL REFERENCES users(id), seller_id UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), UNIQUE(listing_id,buyer_id,seller_id), CHECK(buyer_id <> seller_id)
);
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES users(id), body TEXT NOT NULL CHECK(length(trim(body)) > 0),
  attachment_url TEXT, read_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE listing_bids (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), listing_id UUID NOT NULL REFERENCES mango_listings(id),
  buyer_id UUID NOT NULL REFERENCES users(id), quantity_kg NUMERIC(12,2) NOT NULL CHECK(quantity_kg > 0),
  offered_price_per_kg NUMERIC(12,2) NOT NULL CHECK(offered_price_per_kg > 0),
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','accepted','rejected','withdrawn','expired')),
  expires_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE quality_inspections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), listing_id UUID NOT NULL REFERENCES mango_listings(id),
  inspector_id UUID REFERENCES users(id), grade VARCHAR(30), ripeness VARCHAR(30),
  defects JSONB NOT NULL DEFAULT '[]'::jsonb, notes TEXT, image_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
  inspection_status VARCHAR(20) NOT NULL DEFAULT 'pending', inspected_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE storage_facilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), owner_id UUID NOT NULL REFERENCES users(id),
  name VARCHAR(180) NOT NULL, address TEXT NOT NULL, state VARCHAR(100), district VARCHAR(100),
  capacity_kg NUMERIC(14,2) NOT NULL CHECK(capacity_kg > 0), available_capacity_kg NUMERIC(14,2) NOT NULL CHECK(available_capacity_kg >= 0),
  temperature_controlled BOOLEAN NOT NULL DEFAULT FALSE, contact_phone VARCHAR(20), status VARCHAR(20) NOT NULL DEFAULT 'pending'
);
CREATE TABLE storage_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), facility_id UUID NOT NULL REFERENCES storage_facilities(id),
  user_id UUID NOT NULL REFERENCES users(id), quantity_kg NUMERIC(12,2) NOT NULL CHECK(quantity_kg > 0),
  start_date DATE NOT NULL, end_date DATE NOT NULL, quoted_amount NUMERIC(14,2), status VARCHAR(20) NOT NULL DEFAULT 'requested',
  CHECK(end_date >= start_date)
);
CREATE TABLE shipment_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), shipment_id UUID NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
  event_code VARCHAR(50) NOT NULL, description TEXT, location_name TEXT, latitude NUMERIC(10,7), longitude NUMERIC(10,7),
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), created_by UUID REFERENCES users(id)
);
CREATE TABLE notification_preferences (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  in_app BOOLEAN NOT NULL DEFAULT TRUE, sms BOOLEAN NOT NULL DEFAULT FALSE, email BOOLEAN NOT NULL DEFAULT TRUE,
  push BOOLEAN NOT NULL DEFAULT TRUE, quiet_hours JSONB NOT NULL DEFAULT '{}'::jsonb, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE disputes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), order_id UUID NOT NULL REFERENCES orders(id),
  raised_by UUID NOT NULL REFERENCES users(id), reason VARCHAR(80) NOT NULL, description TEXT NOT NULL,
  evidence_urls JSONB NOT NULL DEFAULT '[]'::jsonb, status VARCHAR(20) NOT NULL DEFAULT 'open',
  resolution TEXT, resolved_by UUID REFERENCES users(id), created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), resolved_at TIMESTAMPTZ
);
CREATE TABLE audit_logs (
  id BIGSERIAL PRIMARY KEY, actor_id UUID REFERENCES users(id), action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(80) NOT NULL, entity_id UUID, metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_address INET, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_messages_conversation_created ON messages(conversation_id,created_at DESC);
CREATE INDEX idx_bids_listing_status ON listing_bids(listing_id,status,created_at DESC);
CREATE INDEX idx_reviews_seller ON listing_reviews(seller_id,created_at DESC);
CREATE INDEX idx_alerts_active ON price_alerts(is_active) WHERE is_active=TRUE;
CREATE INDEX idx_shipment_events_time ON shipment_events(shipment_id,occurred_at DESC);
CREATE INDEX idx_audit_entity ON audit_logs(entity_type,entity_id,created_at DESC);
CREATE INDEX idx_storage_area ON storage_facilities(state,district,status);
