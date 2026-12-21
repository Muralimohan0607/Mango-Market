import time
import uuid

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.api.v1.router import api_router
from app.core.config import get_settings
from app.core.database import get_engine
from app.core.exceptions import register_exception_handlers
from app.schemas.common import HealthResponse

settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    description=(
        "Complete Python FastAPI + PostgreSQL backend for Mango Market. "
        "Covers authentication, RBAC, product catalogue, quality grading, inventory ledger, "
        "cart & checkout, orders, idempotent payment records, reviews, notifications, "
        "private messaging, bids, shipment tracking, and admin moderation."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
)

# CORS configured strictly from environment
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def request_context_middleware(request: Request, call_next):
    request_id = request.headers.get("X-Request-ID") or str(uuid.uuid4())
    request.state.request_id = request_id
    start = time.perf_counter()
    response = await call_next(request)
    elapsed_ms = round((time.perf_counter() - start) * 1000, 2)
    response.headers["X-Request-ID"] = request_id
    response.headers["X-Process-Time-Ms"] = str(elapsed_ms)
    return response


register_exception_handlers(app)


@app.get("/", tags=["Root"])
def root():
    return {
        "service": settings.app_name,
        "status": "ok",
        "docs": "/docs",
        "redoc": "/redoc",
        "health": f"{settings.api_v1_prefix}/health",
        "api_prefix": settings.api_v1_prefix,
    }


@app.get(f"{settings.api_v1_prefix}/health", response_model=HealthResponse, tags=["Health"])
def health_check():
    db_status = "disconnected"
    try:
        with get_engine().connect() as conn:
            conn.execute(text("SELECT 1"))
        db_status = "connected"
    except Exception:
        db_status = "unreachable"
    return HealthResponse(
        status="ok",
        service="mango-market-fastapi",
        database=db_status,
        environment=settings.environment,
    )


app.include_router(api_router, prefix=settings.api_v1_prefix)
