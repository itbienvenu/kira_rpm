from uuid import UUID

from app.core.exceptions import ClinicalException, ForbiddenException
from app.db.models import RehabSession, User, UserRole
from app.repositories.pose_library_repository import PoseLibraryRepository
from app.repositories.session_repository import SessionRepository
from app.repositories.user_repository import UserRepository
from app.schemas.dtos import SessionCreate, SessionPublic


class SessionService:
    def __init__(
        self,
        sessions: SessionRepository,
        pose_library: PoseLibraryRepository,
        users: UserRepository,
    ) -> None:
        self._sessions = sessions
        self._pose_library = pose_library
        self._users = users

    async def create(self, body: SessionCreate, actor: User) -> SessionPublic:
        if actor.role != UserRole.PATIENT:
            raise ForbiddenException(
                error_code="PATIENT_ONLY",
                message="Only patients can upload rehab sessions",
            )

        if body.ended_at < body.started_at:
            raise ClinicalException(
                error_code="INVALID_SESSION_WINDOW",
                message="ended_at must be after started_at",
            )

        if body.max_angle_deg < body.min_angle_deg:
            raise ClinicalException(
                error_code="INVALID_ANGLE_RANGE",
                message="max_angle_deg must be >= min_angle_deg",
            )

        catalog = self._pose_library.load()
        if body.pose_library_version != catalog.get("version"):
            raise ClinicalException(
                error_code="POSE_LIBRARY_VERSION_MISMATCH",
                message="Client pose library version does not match server catalog",
                details={
                    "client": body.pose_library_version,
                    "server": catalog.get("version"),
                },
            )

        exercise = self._pose_library.get_exercise(body.exercise_code)
        if body.max_angle_deg > float(exercise["max_angle_deg"]) + 5:
            raise ClinicalException(
                error_code="CLINICAL_ROM_OUT_OF_PROTOCOL",
                message="Reported max angle exceeds protocol bounds",
                details={
                    "reported_max": body.max_angle_deg,
                    "protocol_max": exercise["max_angle_deg"],
                },
            )

        existing = await self._sessions.get_by_client_id(body.client_generated_id)
        if existing is not None:
            if existing.patient_id != actor.id:
                raise ForbiddenException(
                    message="client_generated_id belongs to another patient",
                )
            return SessionPublic.model_validate(existing)

        row = RehabSession(
            client_generated_id=body.client_generated_id,
            patient_id=actor.id,
            exercise_code=body.exercise_code,
            pose_library_version=body.pose_library_version,
            started_at=body.started_at,
            ended_at=body.ended_at,
            reps_completed=body.reps_completed,
            max_angle_deg=body.max_angle_deg,
            min_angle_deg=body.min_angle_deg,
            avg_confidence=body.avg_confidence,
            compensation_events=[e.model_dump() for e in body.compensation_events],
            landmarks_summary=body.landmarks_summary.model_dump(),
        )
        created = await self._sessions.create(row)
        return SessionPublic.model_validate(created)

    async def list_mine(
        self,
        actor: User,
        *,
        limit: int = 20,
        offset: int = 0,
    ) -> dict:
        if actor.role != UserRole.PATIENT:
            raise ForbiddenException(message="Only patients list their own sessions here")
        rows, total = await self._sessions.list_for_patient(
            actor.id, limit=limit, offset=offset
        )
        return {
            "items": [SessionPublic.model_validate(r).model_dump(mode="json") for r in rows],
            "total_count": total,
            "limit": limit,
            "offset": offset,
        }

    async def list_for_patient(
        self,
        patient_id: UUID,
        actor: User,
        *,
        limit: int = 20,
        offset: int = 0,
    ) -> dict:
        if actor.role == UserRole.PATIENT:
            if actor.id != patient_id:
                raise ForbiddenException(message="Patients may only view their own sessions")
        elif actor.role == UserRole.DOCTOR:
            patient = await self._users.get_by_id(patient_id)
            if patient is None or patient.assigned_doctor_id != actor.id:
                raise ForbiddenException(
                    error_code="NOT_ASSIGNED",
                    message="Doctor is not assigned to this patient",
                )
        elif actor.role != UserRole.ADMIN:
            raise ForbiddenException()

        rows, total = await self._sessions.list_for_patient(
            patient_id, limit=limit, offset=offset
        )
        return {
            "items": [SessionPublic.model_validate(r).model_dump(mode="json") for r in rows],
            "total_count": total,
            "limit": limit,
            "offset": offset,
        }
