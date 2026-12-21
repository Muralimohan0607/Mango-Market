# Architecture

The initial system is a modular monolith.

- Next.js serves the public website and role-specific web portals.
- Expo/React Native serves Android and iOS from one codebase.
- NestJS is the source of truth for users, listings, orders, payments and logistics.
- PostgreSQL/PostGIS stores transactional and geographic data.
- Redis is reserved for caching, rate limits and background jobs.
- Socket.IO broadcasts authorized real-time events.
- FastAPI is isolated for analytics/ML workloads.

Do not split into microservices until there is a measured operational reason.
