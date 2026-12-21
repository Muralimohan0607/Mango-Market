-- Forward migration 004: Smart Bidding history, AI assessments, Logistics/GPS/Cold Storage,
-- and Export Management (orders, quality certificates, documentation tracking).
-- Apply AFTER 001_initial.sql, 002_advanced_features.sql, and 003_fastapi_backend.sql.

-- 1. Smart Bidding enhancements (counteroffers, negotiation notes, immutable bid event history)
ALTER TABLE listing_bids
  ADD COLUMN IF NOT EXISTS counter_price_per_kg NUMERIC(12,2) CHECK (counter_price_per_kg IS NULL OR counter_price_per_kg > 0),
  ADD COLUMN IF NOT EXISTS note TEXT,
  ADD COLUMN IF NOT EXISTS is_bulk_negotiation BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE listing_bids DROP CONSTRAINT IF EXISTS listing_bids_status_check;
ALTER TABLE listing_bids ADD CONSTRAINT listing_bids_status_check
  CHECK (status IN ('pending', 'countered', 'accepted', 'rejected', 'withdrawn', 'expired'));

CREATE TABLE IF NOT EXISTS bid_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bid_id UUID NOT NULL REFERENCES listing_bids(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES users(id),
  action VARCHAR(30) NOT NULL CHECK (
    action IN ('placed', 'countered', 'accepted', 'rejected', 'withdrawn', 'expired')
  ),
  price_per_kg NUMERIC(12,2),
  quantity_kg NUMERIC(12,2),
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_bid_events_bid ON bid_events(bid_id, created_at ASC);

-- 2. Saved searches for smart marketplace discovery
CREATE TABLE IF NOT EXISTS saved_searches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(120) NOT NULL,
  filters JSONB NOT NULL DEFAULT '{}'::jsonb,
  notify_on_match BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. AI quality assessment records (advisory; human inspection confirms commercial grade)
CREATE TABLE IF NOT EXISTS ai_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID REFERENCES mango_listings(id) ON DELETE SET NULL,
  uploaded_by UUID REFERENCES users(id),
  filename VARCHAR(255) NOT NULL,
  content_type VARCHAR(80),
  file_size_bytes INT,
  engine_mode VARCHAR(50) NOT NULL DEFAULT 'local_heuristic_advisory',
  predicted_grade VARCHAR(30),
  predicted_ripeness VARCHAR(40),
  confidence NUMERIC(4,3),
  color_metrics JSONB NOT NULL DEFAULT '{}'::jsonb,
  notes TEXT,
  disclaimer TEXT NOT NULL DEFAULT 'Advisory hint only — human inspection determines commercial grade.',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_ai_assessments_listing ON ai_assessments(listing_id, created_at DESC);

-- 4. Logistics enhancements: transporters, vehicles, GPS consent/metadata, cold storage pricing
ALTER TABLE transporters
  ADD COLUMN IF NOT EXISTS contact_phone VARCHAR(20),
  ADD COLUMN IF NOT EXISTS service_states JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS rating NUMERIC(3,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS refrigerated_fleet BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE shipment_tracking
  ADD COLUMN IF NOT EXISTS provider VARCHAR(80) NOT NULL DEFAULT 'manual_device_update',
  ADD COLUMN IF NOT EXISTS accuracy_meters NUMERIC(8,2),
  ADD COLUMN IF NOT EXISTS speed_kmh NUMERIC(6,2),
  ADD COLUMN IF NOT EXISTS temperature_c NUMERIC(5,2),
  ADD COLUMN IF NOT EXISTS consent_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS recorded_by UUID REFERENCES users(id);

ALTER TABLE storage_facilities
  ADD COLUMN IF NOT EXISTS facility_type VARCHAR(40) NOT NULL DEFAULT 'cold_storage',
  ADD COLUMN IF NOT EXISTS rate_per_kg_per_day NUMERIC(8,2) NOT NULL DEFAULT 0.50 CHECK (rate_per_kg_per_day >= 0),
  ADD COLUMN IF NOT EXISTS min_temp_c NUMERIC(4,1),
  ADD COLUMN IF NOT EXISTS max_temp_c NUMERIC(4,1),
  ADD COLUMN IF NOT EXISTS certifications JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_storage_available_lte_capacity'
  ) THEN
    ALTER TABLE storage_facilities
      ADD CONSTRAINT chk_storage_available_lte_capacity CHECK (available_capacity_kg <= capacity_kg);
  END IF;
END $$;

ALTER TABLE storage_bookings
  ADD COLUMN IF NOT EXISTS purpose VARCHAR(80) DEFAULT 'Pre-cooling & storage',
  ADD COLUMN IF NOT EXISTS notes TEXT,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- 5. Export Management: orders, quality certificates, documentation tracking
CREATE TABLE IF NOT EXISTS export_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  export_number VARCHAR(40) UNIQUE NOT NULL,
  order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
  exporter_id UUID NOT NULL REFERENCES users(id),
  buyer_company VARCHAR(200) NOT NULL,
  destination_country VARCHAR(100) NOT NULL,
  destination_port VARCHAR(120),
  variety VARCHAR(100) NOT NULL,
  quantity_kg NUMERIC(12,2) NOT NULL CHECK (quantity_kg > 0),
  incoterms VARCHAR(20) NOT NULL DEFAULT 'FOB',
  hs_code VARCHAR(20) NOT NULL DEFAULT '08045020',
  declared_value_usd NUMERIC(14,2) CHECK (declared_value_usd IS NULL OR declared_value_usd >= 0),
  transport_mode VARCHAR(20) NOT NULL DEFAULT 'air' CHECK (transport_mode IN ('air', 'sea')),
  status VARCHAR(30) NOT NULL DEFAULT 'draft' CHECK (
    status IN ('draft', 'compliance_review', 'certified', 'shipped', 'customs_cleared', 'completed', 'cancelled')
  ),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_export_orders_exporter ON export_orders(exporter_id, created_at DESC);

CREATE TABLE IF NOT EXISTS quality_certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  export_order_id UUID REFERENCES export_orders(id) ON DELETE CASCADE,
  listing_id UUID REFERENCES mango_listings(id) ON DELETE SET NULL,
  certificate_type VARCHAR(80) NOT NULL,
  certificate_number VARCHAR(100) NOT NULL UNIQUE,
  issuing_authority VARCHAR(160) NOT NULL,
  issued_on DATE NOT NULL,
  valid_until DATE,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'expired', 'revoked')),
  document_url TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS export_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  export_order_id UUID NOT NULL REFERENCES export_orders(id) ON DELETE CASCADE,
  document_type VARCHAR(100) NOT NULL,
  title VARCHAR(180) NOT NULL,
  required BOOLEAN NOT NULL DEFAULT TRUE,
  status VARCHAR(20) NOT NULL DEFAULT 'missing' CHECK (
    status IN ('missing', 'uploaded', 'under_review', 'verified', 'rejected')
  ),
  reference_number VARCHAR(100),
  file_url TEXT,
  reviewer_note TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_export_docs_order ON export_documents(export_order_id);

-- 6. updated_at triggers for new mutable tables
DROP TRIGGER IF EXISTS trg_bids_updated_at ON listing_bids;
CREATE TRIGGER trg_bids_updated_at BEFORE UPDATE ON listing_bids
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_storage_facilities_updated_at ON storage_facilities;
CREATE TRIGGER trg_storage_facilities_updated_at BEFORE UPDATE ON storage_facilities
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_export_orders_updated_at ON export_orders;
CREATE TRIGGER trg_export_orders_updated_at BEFORE UPDATE ON export_orders
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_export_docs_updated_at ON export_documents;
CREATE TRIGGER trg_export_docs_updated_at BEFORE UPDATE ON export_documents
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
