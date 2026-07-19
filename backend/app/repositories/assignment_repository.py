from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import AssignmentStatus, ExerciseAssignment


class AssignmentRepository:
    def __init__(self, db: AsyncSession) -> None:
        self._db = db

    async def get_by_id(self, assignment_id: UUID) -> ExerciseAssignment | None:
        result = await self._db.execute(
            select(ExerciseAssignment).where(ExerciseAssignment.id == assignment_id)
        )
        return result.scalar_one_or_none()

    async def list_for_patient(
        self,
        patient_id: UUID,
        *,
        limit: int = 50,
        offset: int = 0,
    ) -> tuple[list[ExerciseAssignment], int]:
        total = int(
            (
                await self._db.execute(
                    select(func.count())
                    .select_from(ExerciseAssignment)
                    .where(ExerciseAssignment.patient_id == patient_id)
                )
            ).scalar_one()
        )
        rows = (
            await self._db.execute(
                select(ExerciseAssignment)
                .where(ExerciseAssignment.patient_id == patient_id)
                .order_by(ExerciseAssignment.created_at.desc())
                .limit(limit)
                .offset(offset)
            )
        ).scalars().all()
        return list(rows), total

    async def list_for_doctor(
        self,
        doctor_id: UUID,
        *,
        status: AssignmentStatus | None = None,
        limit: int = 50,
        offset: int = 0,
    ) -> tuple[list[ExerciseAssignment], int]:
        filters = [ExerciseAssignment.doctor_id == doctor_id]
        if status is not None:
            filters.append(ExerciseAssignment.status == status)
        total = int(
            (
                await self._db.execute(
                    select(func.count()).select_from(ExerciseAssignment).where(*filters)
                )
            ).scalar_one()
        )
        rows = (
            await self._db.execute(
                select(ExerciseAssignment)
                .where(*filters)
                .order_by(ExerciseAssignment.created_at.desc())
                .limit(limit)
                .offset(offset)
            )
        ).scalars().all()
        return list(rows), total

    async def count_active_for_doctor(self, doctor_id: UUID) -> int:
        return int(
            (
                await self._db.execute(
                    select(func.count())
                    .select_from(ExerciseAssignment)
                    .where(
                        ExerciseAssignment.doctor_id == doctor_id,
                        ExerciseAssignment.status == AssignmentStatus.ACTIVE,
                    )
                )
            ).scalar_one()
        )

    async def count_active_all(self) -> int:
        return int(
            (
                await self._db.execute(
                    select(func.count())
                    .select_from(ExerciseAssignment)
                    .where(ExerciseAssignment.status == AssignmentStatus.ACTIVE)
                )
            ).scalar_one()
        )

    async def create(self, row: ExerciseAssignment) -> ExerciseAssignment:
        self._db.add(row)
        await self._db.commit()
        await self._db.refresh(row)
        return row

    async def save(self, row: ExerciseAssignment) -> ExerciseAssignment:
        await self._db.commit()
        await self._db.refresh(row)
        return row
