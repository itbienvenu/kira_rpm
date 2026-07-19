from fastapi import APIRouter, Depends

from app.api.deps import get_current_user, get_exercise_catalog_service
from app.core.envelope import success_envelope
from app.db.models import User
from app.services.exercise_catalog_service import ExerciseCatalogService

router = APIRouter()


@router.get(
    "",
    summary="List exercises",
    description="Return the versioned pose library catalog used for on-device exercise validation.",
)
async def list_exercises(
    _: User = Depends(get_current_user),
    service: ExerciseCatalogService = Depends(get_exercise_catalog_service),
) -> dict:
    return success_envelope(service.list_exercises())


@router.get(
    "/{code}",
    summary="Get exercise",
    description="Return one exercise protocol by stable code from the pose library.",
)
async def get_exercise(
    code: str,
    _: User = Depends(get_current_user),
    service: ExerciseCatalogService = Depends(get_exercise_catalog_service),
) -> dict:
    return success_envelope(service.get_exercise(code))
