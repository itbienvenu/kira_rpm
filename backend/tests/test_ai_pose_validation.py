import pytest
from pydantic import ValidationError

from app.schemas.dtos import AiPoseFrame
from app.services.ai_pose_frame_validator import AiPoseFrameValidator


def test_valid_fixture_passes_schema(valid_pose_frame):
    frame = AiPoseFrame.model_validate(valid_pose_frame)
    assert frame.derived.angle_deg == 95.2


def test_valid_frame_clinically_accepted(valid_pose_frame):
    frame = AiPoseFrame.model_validate(valid_pose_frame)
    result = AiPoseFrameValidator().validate(
        frame,
        required_joints=["LEFT_HIP", "LEFT_KNEE", "LEFT_ANKLE"],
    )
    assert result.clinical_accepted is True


def test_low_confidence_rep_rejected(valid_pose_frame):
    valid_pose_frame["derived"]["confidence"] = 0.2
    valid_pose_frame["derived"]["rep_candidate"] = True
    frame = AiPoseFrame.model_validate(valid_pose_frame)
    result = AiPoseFrameValidator().validate(
        frame,
        required_joints=["LEFT_HIP", "LEFT_KNEE", "LEFT_ANKLE"],
    )
    assert result.clinical_accepted is False
    assert result.error_code == "LOW_CONFIDENCE_REP"


def test_out_of_bounds_coordinate_fails_schema():
    with pytest.raises(ValidationError):
        AiPoseFrame.model_validate(
            {
                "source": "mediapipe_blazepose_mock",
                "timestamp_ms": 1,
                "exercise_code": "knee_flexion_seated",
                "frame_id": "x",
                "landmarks": [
                    {"name": "LEFT_HIP", "x": 1.5, "y": 0.5, "z": 0.0, "visibility": 1.0},
                    {"name": "LEFT_KNEE", "x": 0.5, "y": 0.5, "z": 0.0, "visibility": 1.0},
                    {"name": "LEFT_ANKLE", "x": 0.5, "y": 0.6, "z": 0.0, "visibility": 1.0},
                ],
                "derived": {
                    "primary_joint": "LEFT_KNEE",
                    "angle_deg": 90,
                    "confidence": 0.9,
                    "rep_candidate": False,
                    "compensation_flags": [],
                },
            }
        )