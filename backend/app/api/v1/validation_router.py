from fastapi import APIRouter, Depends

from app.api.deps import get_current_user, get_exercise_catalog_service
from app.core.envelope import success_envelope
from app.db.models import User
from app.schemas.dtos import AiPoseFrame
from app.services.ai_pose_frame_validator import AiPoseFrameValidator
from app.services.exercise_catalog_service import ExerciseCatalogService

router = APIRouter()


@router.post(
    "/pose-frame",
    summary="Validate AI pose frame",
    description=(
        "Validate a MediaPipe-shaped pose frame against schema bounds and clinical rules "
        "(required joints, visibility, confidence for reps). Used by clients/tests to ensure "
        "AI responses are structurally and clinically acceptable."
    ),
)
async def validate_pose_frame(
    body: AiPoseFrame,
    _: User = Depends(get_current_user),
    catalog: ExerciseCatalogService = Depends(get_exercise_catalog_service),
) -> dict:
    exercise = catalog.get_exercise(body.exercise_code)
    required = [exercise["vertex"], exercise["point_a"], exercise["point_b"]]
    result = AiPoseFrameValidator().validate(body, required_joints=required)
    return success_envelope(result.model_dump())
