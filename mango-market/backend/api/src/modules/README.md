# API module implementation map

Implement each domain as a NestJS module with controller, service, DTOs, repository, policy/guard and tests. The starter currently exposes health and Swagger only; the feature modules below are planned, not yet implemented.

| Module | Responsibilities | Key routes |
|---|---|---|
| auth/users | OTP, sessions, profiles, language, RBAC | `/v1/auth/*`, `/v1/me` |
| listings/varieties | catalogue, listing CRUD, media, favorites, search | `/v1/listings`, `/v1/varieties` |
| bids/conversations | RFQs, bids, counter-offers, private messages | `/v1/bids`, `/v1/conversations` |
| orders/payments | cart, stock reservation, checkout, webhook, refunds | `/v1/orders`, `/v1/payments/webhook` |
| market-prices | sourced feeds, normalized units, alerts | `/v1/market-prices`, `/v1/price-alerts` |
| quality/reviews | inspection reports, moderation, seller reviews | `/v1/quality`, `/v1/reviews` |
| transport/shipments | quotes, vehicles, shipment events, GPS adapter | `/v1/transport`, `/v1/shipments` |
| storage | facility directory, availability, bookings | `/v1/storage-facilities`, `/v1/storage-bookings` |
| exports | country checklists, secure document records | `/v1/exports` |
| notifications | in-app, email, SMS, push preferences | `/v1/notifications`, `/v1/notification-preferences` |
| disputes/admin | dispute resolution, moderation, audit | `/v1/disputes`, `/v1/admin/*` |

Use DTO validation, guards, ownership checks, rate limiting, idempotency for financial writes, pagination and audit events. Never trust role, price, payment state or seller ID supplied by the client.
