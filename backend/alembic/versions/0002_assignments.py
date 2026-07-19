"""Add exercise_assignments table

Revision ID: 0002_assignments
Revises: 0001_initial
Create Date: 2026-07-19
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "0002_assignments"
down_revision: Union[str, None] = "0001_initial"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "exercise_assignments",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("patient_id", sa.Uuid(), nullable=False),
        sa.Column("doctor_id", sa.Uuid(), nullable=False),
        sa.Column("exercise_code", sa.String(length=128), nullable=False),
        sa.Column("target_reps", sa.Integer(), nullable=False),
        sa.Column("sessions_per_week", sa.Integer(), nullable=False),
        sa.Column("notes", sa.String(length=1000), nullable=True),
        sa.Column(
            "status",
            sa.Enum("ACTIVE", "COMPLETED", "CANCELLED", name="assignmentstatus"),
            nullable=False,
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("(CURRENT_TIMESTAMP)"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("(CURRENT_TIMESTAMP)"),
            nullable=False,
        ),
        sa.ForeignKeyConstraint(["doctor_id"], ["users.id"]),
        sa.ForeignKeyConstraint(["patient_id"], ["users.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_exercise_assignments_patient_id", "exercise_assignments", ["patient_id"])
    op.create_index("ix_exercise_assignments_doctor_id", "exercise_assignments", ["doctor_id"])
    op.create_index("ix_exercise_assignments_exercise_code", "exercise_assignments", ["exercise_code"])
    op.create_index(
        "ix_assignments_patient_status",
        "exercise_assignments",
        ["patient_id", "status"],
    )
    op.create_index(
        "ix_assignments_doctor_created",
        "exercise_assignments",
        ["doctor_id", "created_at"],
    )


def downgrade() -> None:
    op.drop_index("ix_assignments_doctor_created", table_name="exercise_assignments")
    op.drop_index("ix_assignments_patient_status", table_name="exercise_assignments")
    op.drop_index("ix_exercise_assignments_exercise_code", table_name="exercise_assignments")
    op.drop_index("ix_exercise_assignments_doctor_id", table_name="exercise_assignments")
    op.drop_index("ix_exercise_assignments_patient_id", table_name="exercise_assignments")
    op.drop_table("exercise_assignments")
    sa.Enum(name="assignmentstatus").drop(op.get_bind(), checkfirst=True)
