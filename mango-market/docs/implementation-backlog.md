# Implementation backlog

| Epic | Stories | Definition of done |
|---|---|---|
| Identity & trust | OTP provider adapter, refresh-token rotation, RBAC, KYC review, audit trail | Automated authorization tests; secrets externalized; account recovery tested |
| Marketplace | Listing CRUD, media upload, search, favorites, saved filters | Seller ownership enforced; pagination; image validation and moderation |
| Negotiation | RFQ, bids, counter-offers, chat, reviews | Conversation access tested; bid expiry job; review tied to completed order |
| Orders & money | Cart, stock reservation, checkout, webhook, refunds, disputes | Idempotent webhook; transactional stock; reconciliation report |
| Market intelligence | Source adapters, unit normalization, alerts, charts | Source/time/unit always visible; stale-feed warning; no fabricated live data |
| Logistics | Transport quotes, vehicle matching, shipment events, GPS adapter | Consent and provider timestamps; no live label without provider data |
| Storage | Facility directory, capacity calendar, booking | Capacity cannot be double-booked; operator verification |
| AI assistance | Translation, listing helper, image quality hints, forecasts | Human confirmation; model/version logging; bias and quality evaluation |
| Localization | Indian language resource packs, voice flows, accessibility | Reviewed translations; locale tests; keyboard/screen-reader support |
| Export | Country checklist, document vault, shipment milestones | Country/date/source recorded; official rule review; secure document access |
| Operations | Admin console, monitoring, backups, CI/CD, incident response | Restore drill; alerts; security scan; release checklist |

## Environment integrations to configure

- SMS/OTP: select a compliant provider and register templates/sender IDs where required.
- Payments: choose an RBI-compliant payment partner for the business model; configure signed webhooks and refunds.
- Maps/GPS: choose maps and fleet-tracking providers; obtain user/driver consent.
- Object storage: private buckets, malware scanning, signed upload/download URLs and retention policy.
- Push: Firebase Cloud Messaging / Apple Push Notification service.
- Email: transactional email provider with verified domain.
- Market prices: approved data source/API agreement; record provenance and update frequency.
- AI: hosted model provider or self-hosted model with privacy, cost and evaluation controls.

Do not add provider credentials to source control. Keep sandbox and production credentials separate.
