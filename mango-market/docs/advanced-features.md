# Advanced feature pack

This release expands the starter with a feature catalogue, a database migration, and implementation guidance. It is an implementation-ready blueprint, not a claim that third-party services are already connected.

## Marketplace and trade
- Multi-role accounts: farmer, buyer, wholesaler, exporter, importer, transporter, storage operator and admin. Enforce role permissions on the API, not only in the UI.
- Verified farmer/business profiles with document review, verification expiry and admin audit history.
- Rich listings: variety, harvest window, grade, photos, quantity, packaging, farm location, minimum order, availability and listing expiry.
- Buyer RFQs, private negotiation, counter-offers, bulk bids, bid expiry and seller acceptance.
- Favorites, saved searches, seller ratings and verified-purchase reviews with moderation.
- Multi-seller cart should create separate seller fulfilment groups; reserve stock transactionally at checkout.

## Intelligence and discovery
- Advanced filters by variety, state, district, grade, price, quantity, harvest date and delivery radius.
- Mandi price dashboard with source, market, unit, observed time and freshness indicator. Keep farmer asking prices separate from mandi observations.
- User-defined price alerts and saved searches; send only after a validated feed update.
- AI-assisted listing descriptions, multilingual translation and image quality hints. Keep outputs advisory; human inspection determines commercial grade.
- Demand/seasonality and price forecasting only after sufficient clean historical data, back-testing and uncertainty display.

## Logistics and post-harvest
- Transport quote marketplace, vehicle capacity, refrigerated capability, route estimates and shipment event timeline.
- GPS tracking via a contracted provider/device; store consent, provider, timestamp and accuracy. Never simulate live GPS.
- Packhouse, ripening chamber and cold-storage directory with capacity availability and booking workflow.
- Shipment proof-of-pickup, proof-of-delivery, damage evidence and dispute handling.
- Export workspace for buyer country, HS-code research, phytosanitary/quality certificates, invoice, packing list and customs checklist. Requirements must be reviewed against current official destination rules.

## Payments and trust
- Payment gateway adapter, webhook signature validation, idempotency keys, refund workflow and reconciliation ledger.
- Escrow/partial payment only after legal and gateway review; do not store card credentials.
- Dispute centre, evidence attachments, moderation queues, fraud flags and immutable audit events.
- Notification preferences for in-app, email, SMS and push; respect consent, quiet hours and opt-outs.

## Multilingual and accessibility
- Locale keys rather than hard-coded UI strings; start with English, Hindi, Kannada, Telugu, Tamil, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia and Urdu, then add other major Indian languages.
- Store language preference per user; use reviewed translations for legal, payment and safety content.
- Voice search/assisted listing as an optional feature with confirmation before publishing or placing an order.
- Low-bandwidth mode, image compression, resumable uploads, screen-reader labels and large touch targets.

## New migration
Run `database/schema/002_advanced_features.sql` after `001_initial.sql`. Review it in staging, back up the database, and apply via a migration runner. The migration adds favorites, reviews, price alerts, conversations/messages, bids, quality inspections, storage facilities/bookings, shipment events, notification preferences, disputes and audit logs.

## Suggested API surface
- `GET/POST /v1/listings`, `GET /v1/listings/:id`, `POST /v1/listings/:id/favorite`
- `POST /v1/listings/:id/bids`, `PATCH /v1/bids/:id` (seller authorization)
- `GET/POST /v1/conversations`, `GET/POST /v1/conversations/:id/messages`
- `GET/POST /v1/price-alerts`, `GET /v1/market-prices`
- `POST /v1/listings/:id/inspections`, `GET /v1/listings/:id/quality`
- `GET/POST /v1/storage-facilities`, `POST /v1/storage-bookings`
- `GET /v1/shipments/:id/events`, `POST /v1/shipments/:id/events`
- `GET/POST /v1/orders/:id/disputes`, `GET /v1/admin/audit-logs`

All writes need DTO validation, authentication, ownership/role checks, rate limits, audit events and integration tests. Paginate collection endpoints and use stable cursor ordering.

## Delivery order
1. Harden auth, RBAC, file uploads, audit logging and admin moderation.
2. Complete listings, favorites, search, messaging and RFQs/bids.
3. Orders, stock reservation, payment webhooks, refunds and disputes.
4. Price feed ingestion, freshness labels and alerts.
5. Transport bookings, shipment events and storage bookings.
6. Translation, voice, AI assistance and advanced analytics.
7. Export workflows and external integrations after compliance review.

## Acceptance criteria
- No user can read another user's private conversation or mutate another seller's listing/bid.
- Stock cannot be oversold under concurrent checkout.
- Duplicate payment webhooks cannot double-credit an order.
- Every price point exposes source, unit, market and observed timestamp.
- Demo data is visibly labelled; unconfigured integrations return `not_configured` rather than fabricated data.
- Every language can fall back safely to English while translations are reviewed.
