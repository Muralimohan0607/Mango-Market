"""Apply initial Mango Market SQL schemas (001, 002, 003) and reference seeds.

Revision ID: 20261220_0001
Revises:
Create Date: 2026-12-20
"""
from pathlib import Path
from typing import Sequence, Union

from alembic import op

revision: str = "20261220_0001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

REPO_ROOT = Path(__file__).resolve().parents[4]


def _run_sql_file(relative_path: str) -> None:
    sql_path = REPO_ROOT / relative_path
    if not sql_path.exists():
        raise FileNotFoundError(f"SQL migration file not found: {sql_path}")
    op.execute(sql_path.read_text(encoding="utf-8"))


def upgrade() -> None:
    _run_sql_file("database/schema/001_initial.sql")
    _run_sql_file("database/schema/002_advanced_features.sql")
    _run_sql_file("database/schema/003_fastapi_backend.sql")
    _run_sql_file("database/seeds/001_demo.sql")
    _run_sql_file("database/seeds/002_fastapi_seed.sql")


def downgrade() -> None:
    # Intentional no-op to prevent accidental production data loss.
    pass
