from fastapi import APIRouter, Depends, Query

from app.api.deps import get_current_user, get_patient_directory_service
from app.core.envelope import success_envelope
from app.db.models import User
from app.services.patient_directory_service import PatientDirectoryService

router = APIRouter()


@router.get(
    "",
    summary="List patients",
    description="Doctors see assigned patients; admins see all patients. For dashboard UI.",
)
async def list_patients(
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_user),
    service: PatientDirectoryService = Depends(get_patient_directory_service),
) -> dict:
    data = await service.list_patients(current_user, limit=limit, offset=offset)
    return success_envelope(data)
