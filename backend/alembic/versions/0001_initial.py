"""empty message

Revision ID: 0001
Revises:
Create Date: 2026-07-19
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "0001_initial"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "users",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("password_hash", sa.String(length=255), nullable=False),
        sa.Column("role", sa.Enum("PATIENT", "DOCTOR", "ADMIN", name="userrole"), nullable=False),
        sa.Column("full_name", sa.String(length=255), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        sa.Column("assigned_doctor_id", sa.Uuid(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("(CURRENT_TIMESTAMP)"), nullable=False),
        sa.ForeignKeyConstraint(["assigned_doctor_id"], ["users.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("email"),
    )
    op.create_index("ix_users_email", "users", ["email"])
    op.create_index("ix_users_assigned_doctor_id", "users", ["assigned_doctor_id"])

    op.create_table(
        "rehab_sessions",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("client_generated_id", sa.Uuid(), nullable=False),
        sa.Column("patient_id", sa.Uuid(), nullable=False),
        sa.Column("exercise_code", sa.String(length=128), nullable=False),
        sa.Column("pose_library_version", sa.String(length=64), nullable=False),
        sa.Column("started_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("ended_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("reps_completed", sa.Integer(), nullable=False),
        sa.Column("max_angle_deg", sa.Float(), nullable=False),
        sa.Column("min_angle_deg", sa.Float(), nullable=False),
        sa.Column("avg_confidence", sa.Float(), nullable=False),
        sa.Column("compensation_events", sa.JSON(), nullable=False),
        sa.Column("landmarks_summary", sa.JSON(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("(CURRENT_TIMESTAMP)"), nullable=False),
        sa.ForeignKeyConstraint(["patient_id"], ["users.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("client_generated_id", name="uq_session_client_id"),
    )
    op.create_index("ix_rehab_sessions_client_generated_id", "rehab_sessions", ["client_generated_id"])
    op.create_index("ix_rehab_sessions_patient_id", "rehab_sessions", ["patient_id"])
    op.create_index("ix_rehab_sessions_exercise_code", "rehab_sessions", ["exercise_code"])
    op.create_index(
        "ix_rehab_sessions_patient_started",
        "rehab_sessions",
        ["patient_id", "started_at"],
    )


def downgrade() -> None:
    op.drop_index("ix_rehab_sessions_patient_started", table_name="rehab_sessions")
    op.drop_index("ix_rehab_sessions_exercise_code", table_name="rehab_sessions")
    op.drop_index("ix_rehab_sessions_patient_id", table_name="rehab_sessions")
    op.drop_index("ix_rehab_sessions_client_generated_id", table_name="rehab_sessions")
    op.drop_table("rehab_sessions")
    op.drop_index("ix_users_assigned_doctor_id", table_name="users")
    op.drop_index("ix_users_email", table_name="users")
    op.drop_table("users")
    sa.Enum(name="userrole").drop(op.get_bind(), checkfirst=True)
