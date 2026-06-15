"""add prediction audits

Revision ID: 20260604_0006
Revises: 20260603_0005
Create Date: 2026-06-04 00:00:00.000000
"""
from alembic import op
import sqlalchemy as sa


revision = "20260604_0006"
down_revision = "20260603_0005"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "prediction_audits",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("channel", sa.String(length=100), nullable=False),
        sa.Column("fixture_id", sa.String(length=255), nullable=True),
        sa.Column("request_json", sa.JSON(), nullable=False),
        sa.Column("fixture_json", sa.JSON(), nullable=True),
        sa.Column("statistics_json", sa.JSON(), nullable=False),
        sa.Column("sources_json", sa.JSON(), nullable=False),
        sa.Column("model", sa.String(length=255), nullable=True),
        sa.Column("output_text", sa.Text(), nullable=True),
        sa.Column("output_version", sa.String(length=100), nullable=False),
        sa.Column("status", sa.String(length=100), nullable=False),
        sa.Column("error_code", sa.String(length=255), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_prediction_audits_fixture_id"), "prediction_audits", ["fixture_id"], unique=False)


def downgrade() -> None:
    op.drop_index(op.f("ix_prediction_audits_fixture_id"), table_name="prediction_audits")
    op.drop_table("prediction_audits")
