from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import User, UserRole


class UserRepository:
    def __init__(self, db: AsyncSession) -> None:
        self._db = db

    async def get_by_email(self, email: str) -> User | None:
        result = await self._db.execute(select(User).where(User.email == email))
        return result.scalar_one_or_none()

    async def get_by_id(self, user_id: UUID) -> User | None:
        result = await self._db.execute(select(User).where(User.id == user_id))
        return result.scalar_one_or_none()

    async def list_patients_for_doctor(
        self,
        doctor_id: UUID,
        *,
        limit: int = 20,
        offset: int = 0,
    ) -> tuple[list[User], int]:
        base = select(User).where(
            User.role == UserRole.PATIENT,
            User.assigned_doctor_id == doctor_id,
        )
        rows = (await self._db.execute(base)).scalars().all()
        total = len(rows)
        page = (
            await self._db.execute(
                base.order_by(User.created_at.desc()).limit(limit).offset(offset)
            )
        ).scalars().all()
        return list(page), total

    async def list_patients_admin(
        self,
        *,
        limit: int = 20,
        offset: int = 0,
    ) -> tuple[list[User], int]:
        base = select(User).where(User.role == UserRole.PATIENT)
        rows = (await self._db.execute(base)).scalars().all()
        total = len(rows)
        page = (
            await self._db.execute(
                base.order_by(User.created_at.desc()).limit(limit).offset(offset)
            )
        ).scalars().all()
        return list(page), total

    async def create(
        self,
        *,
        email: str,
        password_hash: str,
        full_name: str,
        role: UserRole,
        assigned_doctor_id: UUID | None = None,
    ) -> User:
        user = User(
            email=email.lower(),
            password_hash=password_hash,
            full_name=full_name,
            role=role,
            assigned_doctor_id=assigned_doctor_id,
        )
        self._db.add(user)
        await self._db.commit()
        await self._db.refresh(user)
        return user
