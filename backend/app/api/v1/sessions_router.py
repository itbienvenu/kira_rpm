from uuid import UUID

from fastapi import APIRouter, Depends, Query, status

from app.api.deps import get_current_user, get_session_service
from app.core.envelope import success_envelope
from app.db.models import User
from app.schemas.dtos import SessionCreate
from app.services.session_service import SessionService

router = APIRouter()


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    summary="Upload rehab session",
    description=(
        "Ingest a completed home session (angles, reps, confidence). "
        "Never accepts video. Idempotent on client_generated_id."
    ),
)
async def create_session(
    body: SessionCreate,
    current_user: User = Depends(get_current_user),
    service: SessionService = Depends(get_session_service),
) -> dict:
    created = await service.create(body, actor=current_user)
    return success_envelope(created.model_dump(mode="json"))


@router.get(
    "",
    summary="List my sessions",
    description="Paginated list of sessions for the authenticated patient.",
)
async def list_my_sessions(
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_user),
    service: SessionService = Depends(get_session_service),
) -> dict:
    data = await service.list_mine(current_user, limit=limit, offset=offset)
    return success_envelope(data)


@router.get(
    "/patient/{patient_id}",
    summary="List patient sessions",
    description="Doctor/admin (or self) list sessions for a patient UUID.",
)
async def list_patient_sessions(
    patient_id: UUID,
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_user),
    service: SessionService = Depends(get_session_service),
) -> dict:
    data = await service.list_for_patient(
        patient_id, current_user, limit=limit, offset=offset
    )
    return success_envelope(data)
