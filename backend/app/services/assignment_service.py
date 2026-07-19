from uuid import UUID

from app.core.exceptions import ClinicalException, ForbiddenException, ResourceNotFoundException
from app.db.models import AssignmentStatus, ExerciseAssignment, User, UserRole
from app.repositories.assignment_repository import AssignmentRepository
from app.repositories.pose_library_repository import PoseLibraryRepository
from app.repositories.user_repository import UserRepository
from app.schemas.dtos import AssignmentCreate, AssignmentPublic, AssignmentUpdate


class AssignmentService:
    def __init__(
        self,
        assignments: AssignmentRepository,
        users: UserRepository,
        pose_library: PoseLibraryRepository,
    ) -> None:
        self._assignments = assignments
        self._users = users
        self._pose_library = pose_library

    async def assign(
        self,
        patient_id: UUID,
        body: AssignmentCreate,
        actor: User,
    ) -> AssignmentPublic:
        patient = await self._require_manageable_patient(patient_id, actor)
        exercise = self._pose_library.get_exercise(body.exercise_code)

        row = ExerciseAssignment(
            patient_id=patient.id,
            doctor_id=actor.id if actor.role == UserRole.DOCTOR else (
                patient.assigned_doctor_id or actor.id
            ),
            exercise_code=body.exercise_code,
            target_reps=body.target_reps,
            sessions_per_week=body.sessions_per_week,
            notes=body.notes,
            status=AssignmentStatus.ACTIVE,
        )
        created = await self._assignments.create(row)
        return self._to_public(created, exercise.get("name"))

    async def list_for_patient(
        self,
        patient_id: UUID,
        actor: User,
        *,
        limit: int = 50,
        offset: int = 0,
    ) -> dict:
        await self._require_viewable_patient(patient_id, actor)
        rows, total = await self._assignments.list_for_patient(
            patient_id, limit=limit, offset=offset
        )
        return {
            "items": [self._to_public(r).model_dump(mode="json") for r in rows],
            "total_count": total,
            "limit": limit,
            "offset": offset,
        }

    async def list_mine(
        self,
        actor: User,
        *,
        status: str | None = None,
        limit: int = 50,
        offset: int = 0,
    ) -> dict:
        if actor.role not in {UserRole.DOCTOR, UserRole.ADMIN}:
            raise ForbiddenException(
                error_code="CLINICIAN_ONLY",
                message="Only doctors and admins can list prescriptions",
            )
        status_enum = None
        if status:
            try:
                status_enum = AssignmentStatus(status.upper())
            except ValueError as exc:
                raise ClinicalException(
                    error_code="INVALID_STATUS",
                    message="Status must be ACTIVE, COMPLETED, or CANCELLED",
                ) from exc

        doctor_id = actor.id
        rows, total = await self._assignments.list_for_doctor(
            doctor_id, status=status_enum, limit=limit, offset=offset
        )
        return {
            "items": [self._to_public(r).model_dump(mode="json") for r in rows],
            "total_count": total,
            "limit": limit,
            "offset": offset,
        }

    async def update(
        self,
        assignment_id: UUID,
        body: AssignmentUpdate,
        actor: User,
    ) -> AssignmentPublic:
        row = await self._assignments.get_by_id(assignment_id)
        if row is None:
            raise ResourceNotFoundException(
                error_code="ASSIGNMENT_NOT_FOUND",
                message="Exercise assignment not found",
            )
        await self._require_manageable_patient(row.patient_id, actor)

        try:
            row.status = AssignmentStatus(body.status.upper())
        except ValueError as exc:
            raise ClinicalException(
                error_code="INVALID_STATUS",
                message="Status must be ACTIVE, COMPLETED, or CANCELLED",
            ) from exc

        if body.target_reps is not None:
            row.target_reps = body.target_reps
        if body.sessions_per_week is not None:
            row.sessions_per_week = body.sessions_per_week
        if body.notes is not None:
            row.notes = body.notes

        saved = await self._assignments.save(row)
        return self._to_public(saved)

    async def overview_stats(self, actor: User) -> dict:
        if actor.role not in {UserRole.DOCTOR, UserRole.ADMIN}:
            raise ForbiddenException(message="Clinician only")
        if actor.role == UserRole.DOCTOR:
            _, patient_total = await self._users.list_patients_for_doctor(
                actor.id, limit=1, offset=0
            )
            active = await self._assignments.count_active_for_doctor(actor.id)
        else:
            _, patient_total = await self._users.list_patients_admin(limit=1, offset=0)
            active = await self._assignments.count_active_all()
        return {
            "patient_count": patient_total,
            "active_assignments": active,
        }

    async def _require_manageable_patient(self, patient_id: UUID, actor: User) -> User:
        if actor.role not in {UserRole.DOCTOR, UserRole.ADMIN}:
            raise ForbiddenException(
                error_code="CLINICIAN_ONLY",
                message="Only doctors and admins can manage exercise assignments",
            )
        patient = await self._users.get_by_id(patient_id)
        if patient is None or patient.role != UserRole.PATIENT:
            raise ResourceNotFoundException(
                error_code="PATIENT_NOT_FOUND",
                message="Patient not found",
            )
        if actor.role == UserRole.DOCTOR and patient.assigned_doctor_id != actor.id:
            raise ForbiddenException(
                error_code="NOT_ASSIGNED",
                message="Doctor is not assigned to this patient",
            )
        return patient

    async def _require_viewable_patient(self, patient_id: UUID, actor: User) -> None:
        if actor.role == UserRole.PATIENT and actor.id != patient_id:
            raise ForbiddenException(message="Patients may only view their own assignments")
        if actor.role in {UserRole.DOCTOR, UserRole.ADMIN}:
            await self._require_manageable_patient(patient_id, actor)
        elif actor.role != UserRole.PATIENT:
            raise ForbiddenException()

    def _to_public(
        self,
        row: ExerciseAssignment,
        exercise_name: dict | None = None,
    ) -> AssignmentPublic:
        name = exercise_name
        if name is None:
            try:
                name = self._pose_library.get_exercise(row.exercise_code).get("name")
            except Exception:
                name = None
        return AssignmentPublic(
            id=row.id,
            patient_id=row.patient_id,
            doctor_id=row.doctor_id,
            exercise_code=row.exercise_code,
            target_reps=row.target_reps,
            sessions_per_week=row.sessions_per_week,
            notes=row.notes,
            status=row.status.value,
            created_at=row.created_at,
            updated_at=row.updated_at,
            exercise_name=name,
        )
