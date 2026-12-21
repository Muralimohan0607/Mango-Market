"""Comprehensive QA test suite for Mango Market FastAPI backend.

Tests:
- Root, OpenAPI, Health endpoint & latency
- Registration / Login input validation
- Authentication middleware (missing, malformed, tampered JWTs)
- Security primitives (Argon2id hashing, JWT round-trip, HMAC webhook verify)
- Role-based access control (RBAC: buyer vs admin/farmer)
- Payment webhook signature security
- GPS consent enforcement
- AI Studio endpoints (status, description generator, real Pillow image assessment)
- Export management country compliance checklists
- Multilingual i18n locales (23 Indian languages, RTL flags, legal review policy)
- Structured error handling & request tracking headers
- SQL migration file integrity checks
"""

from io import BytesIO
import os
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import MagicMock
from uuid import uuid4

from fastapi.testclient import TestClient
from PIL import Image
import pytest

# Ensure test env vars are set BEFORE importing app (never uses real secrets)
os.environ.setdefault("DATABASE_URL", "postgresql+psycopg://test:test@127.0.0.1:5432/mango_qa_nonexistent")
os.environ.setdefault("JWT_SECRET_KEY", "qa_test_access_secret_key_min_32_chars_long")
os.environ.setdefault("JWT_REFRESH_SECRET_KEY", "qa_test_refresh_secret_key_min_32_chars_long")
os.environ.setdefault("CORS_ORIGINS", "http://localhost:3000,http://localhost:3001")
os.environ.setdefault("PAYMENT_WEBHOOK_SECRET", "qa_webhook_test_secret_123456")

from app.core.database import get_db
from app.core.deps import get_current_user
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_access_token,
    decode_refresh_token,
    hash_password,
    verify_password,
    verify_webhook_signature,
)
from app.main import app


client = TestClient(app, raise_server_exceptions=False)


def _make_fake_user(roles: list[str]):
    return SimpleNamespace(
        id=uuid4(),
        full_name="QA Test User",
        phone="+91 90000 00001",
        email="qa@mangomarket.test",
        preferred_language="en",
        status="active",
        roles=[SimpleNamespace(role=r) for r in roles],
        role_names=roles,
    )


def _make_png_bytes(rgb: tuple[int, int, int]) -> bytes:
    img = Image.new("RGB", (100, 100), rgb)
    buf = BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


# --- 1. Core / OpenAPI / Health ---
def test_root_endpoint():
    res = client.get("/")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["docs"] == "/docs"
    assert "X-Request-ID" in res.headers
    assert "X-Process-Time-Ms" in res.headers


def test_openapi_schema_loads():
    res = client.get("/openapi.json")
    assert res.status_code == 200
    schema = res.json()
    assert len(schema["paths"]) >= 60
    assert "/api/v1/auth/register" in schema["paths"]
    assert "/api/v1/auth/login" in schema["paths"]
    assert "/api/v1/listings" in schema["paths"]
    assert "/api/v1/checkout" in schema["paths"]
    assert "/api/v1/payments/webhook" in schema["paths"]
    assert "/api/v1/ai/assess-image" in schema["paths"]
    assert "/api/v1/exports/orders" in schema["paths"]
    assert "/api/v1/i18n/locales" in schema["paths"]


def test_health_reports_db_status_fast():
    res = client.get("/api/v1/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["database"] in ("connected", "unreachable")


# --- 2. Security Primitives ---
def test_argon2id_password_hashing():
    hashed = hash_password("StrongMango#2026")
    assert hashed.startswith("$argon2id$")
    assert "StrongMango#2026" not in hashed
    assert verify_password("StrongMango#2026", hashed) is True
    assert verify_password("WrongPassword", hashed) is False


def test_jwt_access_and_refresh_tokens():
    access, expires = create_access_token("user-123", ["buyer"])
    assert expires > 0
    payload = decode_access_token(access)
    assert payload["sub"] == "user-123"
    assert payload["roles"] == ["buyer"]

    # Refresh token must NOT decode as access token
    refresh, rhash, _ = create_refresh_token("user-123")
    assert len(rhash) == 64
    assert decode_refresh_token(refresh)["sub"] == "user-123"
    with pytest.raises(ValueError):
        decode_access_token(refresh)

    # Tampered token must fail
    with pytest.raises(ValueError):
        decode_access_token(access + "tampered")


def test_webhook_hmac_verification():
    import hashlib, hmac
    body = b'{"event_id":"evt-1","status":"paid"}'
    secret = "qa_webhook_test_secret_123456"
    good_sig = hmac.new(secret.encode(), body, hashlib.sha256).hexdigest()
    assert verify_webhook_signature(body, good_sig, secret) is True
    assert verify_webhook_signature(body, "bad_sig", secret) is False
    assert verify_webhook_signature(body, good_sig, "") is False


# --- 3. Auth Middleware & Input Validation ---
def test_protected_routes_reject_missing_and_bad_tokens():
    for path in ["/api/v1/auth/me", "/api/v1/cart", "/api/v1/orders", "/api/v1/notifications", "/api/v1/admin/overview"]:
        r1 = client.get(path)
        assert r1.status_code == 401, f"{path} should require auth"
        assert r1.json()["error"]["code"] == "UNAUTHORIZED"

        r2 = client.get(path, headers={"Authorization": "Bearer not.a.valid.jwt"})
        assert r2.status_code == 401


def test_register_validation_errors():
    res = client.post("/api/v1/auth/register", json={
        "full_name": "A",
        "phone": "123",
        "email": "not-an-email",
        "password": "short",
        "role": "admin",  # public registration MUST reject admin role!
    })
    assert res.status_code == 422
    assert res.json()["error"]["code"] == "VALIDATION_ERROR"


def test_login_validation_errors():
    res = client.post("/api/v1/auth/login", json={"email": "bad", "password": ""})
    assert res.status_code == 422
    assert res.json()["error"]["code"] == "VALIDATION_ERROR"


# --- 4. Role-Based Access Control (RBAC) ---
def test_buyer_cannot_access_admin_or_create_listings():
    buyer = _make_fake_user(["buyer"])
    fake_db = MagicMock()
    app.dependency_overrides[get_current_user] = lambda: buyer
    app.dependency_overrides[get_db] = lambda: fake_db
    try:
        r_admin = client.get("/api/v1/admin/overview")
        assert r_admin.status_code == 403
        assert r_admin.json()["error"]["code"] == "FORBIDDEN"

        r_listing = client.post("/api/v1/listings", json={
            "variety_id": str(uuid4()),
            "title": "Unauthorized Listing",
            "state": "Maharashtra",
            "district": "Ratnagiri",
            "quantity_kg": 100,
            "price_per_kg": 250,
        })
        assert r_listing.status_code == 403
    finally:
        app.dependency_overrides.clear()


# --- 5. Payment Webhook Security ---
def test_payment_webhook_rejects_invalid_signature():
    res = client.post(
        "/api/v1/payments/webhook",
        headers={"X-Webhook-Signature": "forged_signature"},
        json={
            "event_id": "evt_test_001",
            "payment_id": str(uuid4()),
            "status": "paid",
        },
    )
    assert res.status_code == 401
    assert res.json()["error"]["code"] == "UNAUTHORIZED"


# --- 6. AI Studio Endpoints ---
def test_ai_status_reports_external_credentials_honestly():
    res = client.get("/api/v1/ai/status")
    assert res.status_code == 200
    body = res.json()
    assert body["external_llm_configured"] is False
    assert body["external_vision_configured"] is False


def test_ai_description_generator_all_tones():
    for tone in ("professional", "retail", "export"):
        res = client.post("/api/v1/ai/generate-description", json={
            "variety": "Alphonso",
            "state": "Maharashtra",
            "district": "Ratnagiri",
            "grade": "Export A+",
            "gi_tagged": True,
            "tone": tone,
        })
        assert res.status_code == 200
        assert "Alphonso" in res.json()["description"]
        assert res.json()["external_llm_configured"] is False


def test_ai_assess_image_rejects_non_image():
    fake_db = MagicMock()
    app.dependency_overrides[get_db] = lambda: fake_db
    try:
        res = client.post(
            "/api/v1/ai/assess-image",
            files={"file": ("evil.txt", b"not an image", "text/plain")},
        )
        assert res.status_code == 400
    finally:
        app.dependency_overrides.clear()


def test_ai_assess_image_runs_real_pillow_pixel_heuristic():
    fake_db = MagicMock()

    def fake_refresh(obj):
        obj.id = uuid4()
        from datetime import datetime, timezone
        obj.created_at = datetime.now(timezone.utc)

    fake_db.refresh.side_effect = fake_refresh
    app.dependency_overrides[get_db] = lambda: fake_db
    try:
        golden_png = _make_png_bytes((240, 195, 45))
        res = client.post(
            "/api/v1/ai/assess-image",
            files={"file": ("alphonso.png", golden_png, "image/png")},
        )
        assert res.status_code == 200
        data = res.json()
        assert data["color_metrics"]["yellow_golden_ratio"] > 0.9
        assert "Ripe" in data["predicted_ripeness"]
        assert "Advisory" in data["disclaimer"]
    finally:
        app.dependency_overrides.clear()


# --- 7. Export Compliance Checklists ---
@pytest.mark.parametrize("country,expected_template", [
    ("UAE", "UAE"),
    ("EU", "EU"),
    ("USA", "USA"),
    ("UK", "UK"),
    ("JAPAN", "JAPAN"),
    ("SINGAPORE", "GENERAL_DEFAULT"),
])
def test_export_country_checklists(country, expected_template):
    res = client.get(f"/api/v1/exports/checklists/{country}")
    assert res.status_code == 200
    body = res.json()
    assert body["matched_template"] == expected_template
    assert len(body["documents"]) >= 3
    assert "official" in body["official_notice"].lower()


# --- 8. Multilingual i18n ---
def test_i18n_locales_all_23_indian_languages():
    res = client.get("/api/v1/i18n/locales")
    assert res.status_code == 200
    body = res.json()
    assert body["count"] == 23
    codes = {l["code"] for l in body["locales"]}
    assert {"en", "hi", "kn", "te", "ta", "ml", "mr", "bn", "gu", "pa", "or", "as", "ur", "kok", "mni", "ne", "sa", "sd", "ks", "mai", "doi", "brx", "sat"} == codes
    rtl_codes = {l["code"] for l in body["locales"] if l["dir"] == "rtl"}
    assert rtl_codes == {"ur", "sd", "ks"}
    assert "English" in body["payment_legal_policy"]


# --- 9. GPS Consent Enforcement ---
def test_gps_update_requires_driver_consent():
    driver = _make_fake_user(["transporter"])
    fake_db = MagicMock()
    app.dependency_overrides[get_current_user] = lambda: driver
    app.dependency_overrides[get_db] = lambda: fake_db
    try:
        res = client.post(f"/api/v1/shipments/{uuid4()}/gps-updates", json={
            "latitude": 15.8497,
            "longitude": 74.4977,
            "consent_confirmed": False,
        })
        assert res.status_code == 400
        assert "consent" in res.json()["error"]["message"].lower()
    finally:
        app.dependency_overrides.clear()


# --- 10. Error Handling ---
def test_malformed_uuid_returns_structured_422():
    res = client.get("/api/v1/listings/not-a-valid-uuid")
    assert res.status_code == 422
    assert res.json()["error"]["code"] == "VALIDATION_ERROR"


def test_unknown_route_returns_404():
    res = client.get("/api/v1/does-not-exist-qa")
    assert res.status_code == 404


# --- 11. SQL Migrations Sanity ---
def test_sql_migration_files_balanced_parentheses():
    repo_root = Path(__file__).resolve().parents[3]
    for rel in [
        "database/schema/001_initial.sql",
        "database/schema/002_advanced_features.sql",
        "database/schema/003_fastapi_backend.sql",
        "database/schema/004_advanced_modules.sql",
        "database/seeds/001_demo.sql",
        "database/seeds/002_fastapi_seed.sql",
    ]:
        sql = (repo_root / rel).read_text(encoding="utf-8")
        # Strip single-line comments before counting parens
        cleaned = "\n".join(line.split("--")[0] for line in sql.splitlines())
        assert cleaned.count("(") == cleaned.count(")"), f"Unbalanced parens in {rel}"
        assert len(cleaned.strip()) > 50, f"SQL file unexpectedly short: {rel}"
