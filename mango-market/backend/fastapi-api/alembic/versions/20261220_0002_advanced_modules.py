"""Apply advanced marketplace modules migration 004.

Revision ID: 20261220_0002
Revises: 20261220_0001
Create Date: 2026-12-20
"""
from pathlib import Path
from typing import Sequence, Union

from alembic import op

revision: str = "20261220_0002"
down_revision: Union[str, None] = "20261220_0001"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

REPO_ROOT = Path(__file__).resolve().parents[4]


def upgrade() -> None:
    sql_path = REPO_ROOT / "database/schema/004_advanced_modules.sql"
    op.execute(sql_path.read_text(encoding="utf-8"))


def downgrade() -> None:
    pass
