from app.core.exceptions import ForbiddenException
from app.db.models import User, UserRole
from app.repositories.user_repository import UserRepository
from app.schemas.dtos import UserPublic


class PatientDirectoryService:
    def __init__(self, users: UserRepository) -> None:
        self._users = users

    async def list_patients(self, actor: User, *, limit: int = 20, offset: int = 0) -> dict:
        if actor.role == UserRole.DOCTOR:
            rows, total = await self._users.list_patients_for_doctor(
                actor.id, limit=limit, offset=offset
            )
        elif actor.role == UserRole.ADMIN:
            rows, total = await self._users.list_patients_admin(limit=limit, offset=offset)
        else:
            raise ForbiddenException(
                error_code="CLINICIAN_ONLY",
                message="Only doctors and admins can list patients",
            )

        return {
            "items": [
                UserPublic(
                    id=u.id,
                    email=u.email,
                    full_name=u.full_name,
                    role=u.role.value,
                    assigned_doctor_id=u.assigned_doctor_id,
                ).model_dump(mode="json")
                for u in rows
            ],
            "total_count": total,
            "limit": limit,
            "offset": offset,
        }
