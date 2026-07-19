from uuid import UUID

from fastapi import APIRouter, Depends, Query, status

from app.api.deps import get_assignment_service, get_current_user
from app.core.envelope import success_envelope
from app.db.models import User
from app.schemas.dtos import AssignmentCreate, AssignmentUpdate
from app.services.assignment_service import AssignmentService

router = APIRouter()


@router.get(
    "/overview",
    summary="Clinician overview stats",
    description="Patient and active assignment counts for the doctor dashboard home.",
)
async def overview(
    current_user: User = Depends(get_current_user),
    service: AssignmentService = Depends(get_assignment_service),
) -> dict:
    return success_envelope(await service.overview_stats(current_user))


@router.get(
    "",
    summary="List my prescriptions",
    description="List exercise assignments created by the authenticated doctor.",
)
async def list_mine(
    status_filter: str | None = Query(None, alias="status"),
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_user),
    service: AssignmentService = Depends(get_assignment_service),
) -> dict:
    data = await service.list_mine(
        current_user, status=status_filter, limit=limit, offset=offset
    )
    return success_envelope(data)


@router.get(
    "/patient/{patient_id}",
    summary="List patient assignments",
    description="List exercise prescriptions for a patient (doctor must be assigned).",
)
async def list_for_patient(
    patient_id: UUID,
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_user),
    service: AssignmentService = Depends(get_assignment_service),
) -> dict:
    data = await service.list_for_patient(
        patient_id, current_user, limit=limit, offset=offset
    )
    return success_envelope(data)


@router.post(
    "/patient/{patient_id}",
    status_code=status.HTTP_201_CREATED,
    summary="Assign exercise",
    description="Prescribe an exercise from the pose library to an assigned patient.",
)
async def assign_exercise(
    patient_id: UUID,
    body: AssignmentCreate,
    current_user: User = Depends(get_current_user),
    service: AssignmentService = Depends(get_assignment_service),
) -> dict:
    created = await service.assign(patient_id, body, current_user)
    return success_envelope(created.model_dump(mode="json"))


@router.patch(
    "/{assignment_id}",
    summary="Update assignment",
    description="Update status, reps, or notes on an exercise assignment.",
)
async def update_assignment(
    assignment_id: UUID,
    body: AssignmentUpdate,
    current_user: User = Depends(get_current_user),
    service: AssignmentService = Depends(get_assignment_service),
) -> dict:
    updated = await service.update(assignment_id, body, current_user)
    return success_envelope(updated.model_dump(mode="json"))
