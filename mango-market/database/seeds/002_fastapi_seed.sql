-- Safe, idempotent reference seed data for FastAPI backend.
-- Contains NO hardcoded passwords, API keys, or fake live market rates.

INSERT INTO product_categories (slug, name, description) VALUES
  ('fresh-table', 'Fresh Table Mangoes', 'Tree-ripened & naturally ripened mangoes for households and retailers.'),
  ('export-grade', 'Export Grade Lots', 'APEDA packhouse-ready cartons with low defect tolerance.'),
  ('organic-certified', 'Organic Certified', 'Cultivated under organic, residue-free orchard protocols.'),
  ('processing-pulp', 'Processing & Pulp', 'Bulk crates ideal for pulp, juice, pickle, and food processing.'),
  ('gift-boxes', 'Premium Gift Boxes', 'Cushioned 1-dozen and 5 kg orchard gift cartons.')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO mango_varieties (name, slug, description, origin_state, season_window, flavour_profile) VALUES
  ('Alphonso', 'alphonso', 'Coastal GI-tagged cultivar prized for rich saffron aroma.', 'Maharashtra', 'Mar – Jun', 'Rich, saffron-sweet, fiberless'),
  ('Kesar', 'kesar', 'Bright saffron pulp grown in the Gir belt of Gujarat.', 'Gujarat', 'Apr – Jul', 'Honeyed, floral, aromatic'),
  ('Banganapalli', 'banganapalli', 'Large golden South Indian cultivar with firm smooth skin.', 'Andhra Pradesh', 'Apr – Jun', 'Mildly sweet, smooth, crisp'),
  ('Totapuri', 'totapuri', 'Beak-tipped bulk variety ideal for processing and retail.', 'Karnataka', 'May – Jul', 'Balanced tangy-sweet, firm'),
  ('Dashehari', 'dashehari', 'Heritage North Indian cultivar from Malihabad orchards.', 'Uttar Pradesh', 'Jun – Aug', 'Floral, sweet, small seed'),
  ('Langra', 'langra', 'Stays vibrant green even when peak-ripe inside.', 'Uttar Pradesh', 'Jul – Aug', 'Juicy, citrus-sweet, aromatic'),
  ('Himayat', 'himayat', 'Rare royal variety (Imam Pasand) with creamy texture.', 'Andhra Pradesh', 'May – Jun', 'Creamy, rich, citrus hint'),
  ('Badami', 'badami', 'Golden Karnataka cultivar similar in aroma to Alphonso.', 'Karnataka', 'Apr – Jun', 'Sweet, tropical, soft flesh')
ON CONFLICT (name) DO UPDATE SET
  slug = EXCLUDED.slug,
  season_window = EXCLUDED.season_window,
  flavour_profile = EXCLUDED.flavour_profile;

INSERT INTO markets (external_code, name, state, district) VALUES
  ('MH-VASHI', 'Vashi APMC (Mumbai)', 'Maharashtra', 'Thane'),
  ('MH-RATNA', 'Ratnagiri Mandi', 'Maharashtra', 'Ratnagiri'),
  ('GJ-TALALA', 'Talala Gir APMC', 'Gujarat', 'Junagadh'),
  ('AP-VIJ', 'Vijayawada Market Yard', 'Andhra Pradesh', 'NTR (Vijayawada)'),
  ('KA-SRIN', 'Srinivaspur APMC', 'Karnataka', 'Kolar'),
  ('UP-MALIH', 'Malihabad Mandi', 'Uttar Pradesh', 'Lucknow'),
  ('UP-VNS', 'Varanasi Fruit Mandi', 'Uttar Pradesh', 'Varanasi'),
  ('KA-YESH', 'Yeshwanthpur APMC', 'Karnataka', 'Bengaluru Urban')
ON CONFLICT DO NOTHING;
