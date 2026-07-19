from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import RehabSession


class SessionRepository:
    def __init__(self, db: AsyncSession) -> None:
        self._db = db

    async def get_by_client_id(self, client_generated_id: UUID) -> RehabSession | None:
        result = await self._db.execute(
            select(RehabSession).where(RehabSession.client_generated_id == client_generated_id)
        )
        return result.scalar_one_or_none()

    async def list_for_patient(
        self,
        patient_id: UUID,
        *,
        limit: int = 20,
        offset: int = 0,
    ) -> tuple[list[RehabSession], int]:
        count_stmt = (
            select(func.count())
            .select_from(RehabSession)
            .where(RehabSession.patient_id == patient_id)
        )
        total = int((await self._db.execute(count_stmt)).scalar_one())

        result = await self._db.execute(
            select(RehabSession)
            .where(RehabSession.patient_id == patient_id)
            .order_by(RehabSession.started_at.desc())
            .limit(limit)
            .offset(offset)
        )
        return list(result.scalars().all()), total

    async def create(self, session: RehabSession) -> RehabSession:
        self._db.add(session)
        await self._db.commit()
        await self._db.refresh(session)
        return session
