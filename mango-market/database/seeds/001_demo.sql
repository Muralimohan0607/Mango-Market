-- Clearly labelled DEMO seed data only. Not live prices or real farmer records.
INSERT INTO mango_varieties (name, description, origin_state) VALUES
('Alphonso', 'Demo catalogue entry', 'Maharashtra'),
('Banganapalli', 'Demo catalogue entry', 'Andhra Pradesh'),
('Totapuri', 'Demo catalogue entry', 'Karnataka'),
('Kesar', 'Demo catalogue entry', 'Gujarat'),
('Dashehari', 'Demo catalogue entry', 'Uttar Pradesh')
ON CONFLICT (name) DO NOTHING;
