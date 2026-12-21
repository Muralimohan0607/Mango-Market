# Mango Market — Python FastAPI & PostgreSQL Backend

Production-structured FastAPI backend implementing all 15 marketplace domains.

> **Relationship to existing folders:**
> - `backend/api/` (NestJS starter) and `backend/ai-service/` (FastAPI analytics stub) are preserved untouched.
> - `database/schema/001_initial.sql` and `002_advanced_features.sql` are preserved; `003_fastapi_backend.sql` extends them cleanly.

## Implemented Domains

1. User registration, login, rotating refresh tokens & logout (`/api/v1/auth/*`)
2. Role-based access control (`farmer`, `buyer`, `seller`, `wholesaler`, `admin`)
3. Farmer, buyer & seller profiles + KYC moderation (`/api/v1/users/*`, `/api/v1/sellers/*`)
4. Product categories & mango varieties (`/api/v1/categories`, `/api/v1/varieties`)
5. Mango product listings CRUD + filtering + wishlist (`/api/v1/listings`, `/api/v1/wishlist`)
6. Quality grading & inspection reports (`/api/v1/listings/{id}/quality`)
7. Inventory management with atomic ledger (`/api/v1/listings/{id}/inventory`)
8. Persistent shopping cart & multi-seller checkout (`/api/v1/cart`, `/api/v1/checkout`)
9. Order management & status workflow (`/api/v1/orders/*`)
10. Idempotent payment transaction records & signed webhook hook (`/api/v1/payments/*`)
11. Reviews & ratings tied to listings (`/api/v1/listings/{id}/reviews`)
12. Notifications & preferences (`/api/v1/notifications/*`)
13. Private buyer-seller messaging (`/api/v1/conversations/*`)
14. Bids / RFQ negotiation (`/api/v1/bids/*`)
15. Delivery & shipment milestone tracking (`/api/v1/shipments/*`, `/api/v1/transport-bookings`)
16. Mandi price observations & price alerts (`/api/v1/market-prices`, `/api/v1/price-alerts`)
17. Admin moderation & immutable audit logs (`/api/v1/admin/*`)

## Setup (Local)

```powershell
cd mango-market/backend/fastapi-api
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
# Edit .env with your DATABASE_URL and strong random JWT secrets
```

### Apply Database Schema

Option A — Raw SQL migrations (recommended if using `postgis/postgis:16-3.4`):
```powershell
psql $env:DATABASE_URL -f ../../database/schema/001_initial.sql
psql $env:DATABASE_URL -f ../../database/schema/002_advanced_features.sql
psql $env:DATABASE_URL -f ../../database/schema/003_fastapi_backend.sql
psql $env:DATABASE_URL -f ../../database/seeds/001_demo.sql
psql $env:DATABASE_URL -f ../../database/seeds/002_fastapi_seed.sql
```

Option B — Alembic:
```powershell
alembic upgrade head
```

### Run API Server

```powershell
uvicorn app.main:app --reload --port 8000
```

- OpenAPI Swagger Docs: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc
- Health Check: http://localhost:8000/api/v1/health

### Connect Next.js Frontend

In `mango-market/apps/web/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```
When `NEXT_PUBLIC_API_URL` is set and the backend is reachable, the frontend authenticates and syncs live data from FastAPI/PostgreSQL. If unreachable or unconfigured, it clearly falls back to local demo mode so the UI remains usable.
