# Mango Market

All-India mango marketplace starter monorepo for farmers, buyers, wholesalers, exporters, importers and transporters.

## Included in this ZIP

- `apps/web`: Next.js website starter with a marketplace dashboard.
- `apps/mobile`: Expo React Native starter app for Android/iOS.
- `backend/api`: NestJS API starter with health endpoint and module layout.
- `backend/ai-service`: FastAPI starter for future analytics and AI.
- `database`: PostgreSQL/PostGIS starter schema and seed data.
- `docs`: architecture, API, data-source, roadmap, advanced feature catalogue and implementation backlog.
- `database/schema/002_advanced_features.sql`: optional migration for bids, chat, reviews, alerts, quality, storage, shipment events, disputes and audit logs.
- `infrastructure`: Docker Compose for PostgreSQL and Redis.

**Important:** This is a runnable project foundation/MVP scaffold, not a completed production marketplace. Real OTP, payments, government market feeds, GPS tracking, export integrations, app-store signing and all-language translations require credentials, provider agreements, implementation and testing. Demo content is clearly labelled.

## Recommended prerequisites

- Node.js 20+
- pnpm 9+
- Python 3.11+
- Docker Desktop
- Git

## Quick start

### 1. Start database and Redis

```bash
docker compose -f infrastructure/docker-compose.yml up -d
```

### 2. Configure environment

Copy `.env.example` to `.env` and update values. Never commit secrets.

### 3. Install JavaScript dependencies

```bash
pnpm install
```

### 4. Start the API

```bash
pnpm --filter @mango-market/api start:dev
```

API: http://localhost:4000  
Swagger: http://localhost:4000/docs

### 5. Start website

```bash
pnpm --filter @mango-market/web dev
```

Website: http://localhost:3000

### 6. Start mobile app

```bash
pnpm --filter @mango-market/mobile start
```

Use Expo Go to preview on a device, or configure Android Studio/Xcode for native builds.

### 7. Start AI service

```bash
cd backend/ai-service
python -m venv .venv
# Windows PowerShell:
.venv\\Scripts\\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

AI service: http://localhost:8000/docs

## Workspace commands

```bash
pnpm dev
pnpm build
pnpm lint
pnpm typecheck
```

## Project principles

- Government mandi prices, farmer asking prices and buyer offers must remain separate.
- Every market-price record must retain source, unit, market and observation timestamp.
- Never show sample/demo values as live prices.
- Use server-side authorization for every protected operation.
- Payment status must be confirmed using verified provider webhooks.
- Do not claim GPS is live unless a real tracking provider/device is connected.
- Export requirements must be checked against current official destination-country rules.

## Advanced feature pack

Read `docs/advanced-features.md` for the expanded feature set and `docs/implementation-backlog.md` for delivery tasks. After applying the initial schema, review and apply `database/schema/002_advanced_features.sql` in a backed-up development/staging database. The additional UI cards and mobile menu are feature previews; corresponding production APIs and provider integrations still need implementation.

See `docs/` for architecture, database and implementation roadmap.
