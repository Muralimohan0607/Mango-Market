# Development roadmap

## MVP
1. Project foundation and CI.
2. Authentication and role-based access.
3. Farmer and buyer profiles.
4. Mango variety catalogue and listings.
5. Search/filter and listing detail.
6. Purchase enquiry/order workflow.
7. Admin moderation.
8. Basic market price ingestion with source labels.

## Release 2
1. Transporter profiles and vehicle listings.
2. Transport quote requests and shipment milestones.
3. Notifications and real-time order updates.
4. Multilingual UI (initially English, Hindi, Kannada, Telugu).

## Release 3
1. Exporter/importer profiles.
2. Country-specific compliance information.
3. Export quotations and document records.
4. Packhouse and cold-storage directory.
5. International shipment milestones.

## Advanced
1. GPS provider integration.
2. Verified government data feeds.
3. AI price forecasting using validated historical data.
4. Image-based quality assistance with human review.
5. Remaining language translations and voice features.

Every phase requires acceptance tests and security review.


## Advanced feature expansion

- **Release 4 — trust and negotiation:** favorites, saved searches, verified reviews, RFQs, bulk bidding, counter-offers and buyer-seller chat.
- **Release 5 — post-harvest and fulfilment:** quality inspection records, packhouse/cold-storage directory, bookings, shipment event timeline, proof of delivery and disputes.
- **Release 6 — intelligence:** price alerts, sourced dashboards, demand/seasonality analytics, AI-assisted listing content and human-reviewed image quality hints.
- **Release 7 — scale and global trade:** multilingual voice assistance, exporter workspaces, destination-specific document checklists, observability and production hardening.

See `advanced-features.md` and `implementation-backlog.md`. The database additions are in `database/schema/002_advanced_features.sql`.
