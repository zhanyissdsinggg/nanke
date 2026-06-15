"""add agent run user id

Revision ID: 20260603_0004
Revises: 20260602_0003
Create Date: 2026-06-03 00:00:00.000000
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "20260603_0004"
down_revision: str | None = "20260602_0003"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    with op.batch_alter_table("agent_runs") as batch_op:
        batch_op.add_column(sa.Column("user_id", sa.Integer(), nullable=True))
        batch_op.create_index("ix_agent_runs_user_id", ["user_id"], unique=False)
        batch_op.create_foreign_key("fk_agent_runs_user_id_users", "users", ["user_id"], ["id"])


def downgrade() -> None:
    with op.batch_alter_table("agent_runs") as batch_op:
        batch_op.drop_constraint("fk_agent_runs_user_id_users", type_="foreignkey")
        batch_op.drop_index("ix_agent_runs_user_id")
        batch_op.drop_column("user_id")
