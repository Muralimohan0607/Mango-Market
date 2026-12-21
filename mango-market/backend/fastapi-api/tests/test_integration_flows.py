"""Unified Web + Mobile + FastAPI integration contract tests."""

import os
from pathlib import Path
from unittest.mock import MagicMock

from fastapi.testclient import TestClient
import pytest

os.environ.setdefault("DATABASE_URL", "postgresql+psycopg://test:test@127.0.0.1:5432/mango_qa_nonexistent")
os.environ.setdefault("JWT_SECRET_KEY", "qa_test_access_secret_key_min_32_chars_long")
os.environ.setdefault("JWT_REFRESH_SECRET_KEY", "qa_test_refresh_secret_key_min_32_chars_long")
os.environ.setdefault(
    "CORS_ORIGINS",
    "http://localhost:3000,http://localhost:3001,http://127.0.0.1:3000,http://127.0.0.1:3001,http://localhost:8081,http://127.0.0.1:8081",
)

from app.main import app

client = TestClient(app, raise_server_exceptions=False)


@pytest.mark.parametrize("origin", [
    "http://localhost:3000",
    "http://localhost:3001",
    "http://localhost:8081",
])
def test_cors_allows_web_and_expo_mobile_origins(origin):
    res = client.options(
        "/api/v1/health",
        headers={
            "Origin": origin,
            "Access-Control-Request-Method": "GET",
            "Access-Control-Request-Headers": "Authorization,Content-Type",
        },
    )
    assert res.status_code == 200
    assert res.headers.get("access-control-allow-origin") == origin
    assert res.headers.get("access-control-allow-credentials") == "true"


def test_web_and_mobile_share_same_api_contract():
    repo = Path(__file__).resolve().parents[3]
    web_client = (repo / "apps/web/lib/api-client.ts").read_text(encoding="utf-8")
    mobile_client = (repo / "apps/mobile/lib/api.ts").read_text(encoding="utf-8")
    for shared_route in ["/health", "/auth/login", "/auth/register", "/auth/refresh", "/auth/logout", "/listings", "/ai/assess-image", "/users/me"]:
        assert shared_route in web_client, f"Web api-client missing {shared_route}"
        assert shared_route in mobile_client, f"Mobile api missing {shared_route}"


def test_seed_script_compiles_cleanly_without_hardcoded_secrets():
    script_path = Path(__file__).resolve().parents[1] / "scripts/seed_dev_data.py"
    source = script_path.read_text(encoding="utf-8")
    compile(source, str(script_path), "exec")
    assert "SEED_DEMO_PASSWORD" in source
    assert "getpass" in source
