from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    role: str
    user_id: UUID


class RefreshRequest(BaseModel):
    refresh_token: str


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=1, max_length=255)
    role: str = Field(description="PATIENT | DOCTOR | ADMIN")
    assigned_doctor_id: UUID | None = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    email: EmailStr
    full_name: str
    role: str
    assigned_doctor_id: UUID | None = None


class CompensationEvent(BaseModel):
    rule: str
    count: int = Field(ge=0)


class LandmarkSample(BaseModel):
    t_ms: int = Field(ge=0)
    angle_deg: float = Field(ge=0, le=180)
    confidence: float = Field(ge=0, le=1)


class LandmarksSummary(BaseModel):
    primary_joint: str
    samples: list[LandmarkSample] = Field(min_length=1)


class SessionCreate(BaseModel):
    """Session upload — landmarks/angles only; never video."""

    model_config = ConfigDict(extra="forbid")

    client_generated_id: UUID
    exercise_code: str = Field(pattern=r"^[a-z0-9_]+$")
    pose_library_version: str
    started_at: datetime
    ended_at: datetime
    reps_completed: int = Field(ge=0, le=500)
    max_angle_deg: float = Field(ge=0, le=180)
    min_angle_deg: float = Field(ge=0, le=180)
    avg_confidence: float = Field(ge=0, le=1)
    compensation_events: list[CompensationEvent] = Field(default_factory=list)
    landmarks_summary: LandmarksSummary


class SessionPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    client_generated_id: UUID
    patient_id: UUID
    exercise_code: str
    pose_library_version: str
    started_at: datetime
    ended_at: datetime
    reps_completed: int
    max_angle_deg: float
    min_angle_deg: float
    avg_confidence: float
    compensation_events: list | dict
    landmarks_summary: dict


class LandmarkPoint(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str
    x: float = Field(ge=0, le=1)
    y: float = Field(ge=0, le=1)
    z: float
    visibility: float = Field(ge=0, le=1)


class DerivedPose(BaseModel):
    model_config = ConfigDict(extra="forbid")

    primary_joint: str
    angle_deg: float = Field(ge=0, le=180)
    confidence: float = Field(ge=0, le=1)
    rep_candidate: bool
    compensation_flags: list[str] = Field(default_factory=list)


class AiPoseFrame(BaseModel):
    """On-device AI frame contract — validates MediaPipe-shaped responses."""

    model_config = ConfigDict(extra="forbid")

    source: str
    timestamp_ms: int = Field(ge=0)
    exercise_code: str = Field(pattern=r"^[a-z0-9_]+$")
    frame_id: str
    landmarks: list[LandmarkPoint] = Field(min_length=3)
    derived: DerivedPose


class AiPoseValidateResponse(BaseModel):
    valid: bool
    clinical_accepted: bool
    error_code: str | None = None
    message: str | None = None
    details: dict = Field(default_factory=dict)


class AssignmentCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    exercise_code: str = Field(pattern=r"^[a-z0-9_]+$")
    target_reps: int = Field(ge=1, le=100)
    sessions_per_week: int = Field(default=3, ge=1, le=14)
    notes: str | None = Field(default=None, max_length=1000)


class AssignmentUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    status: str = Field(description="ACTIVE | COMPLETED | CANCELLED")
    target_reps: int | None = Field(default=None, ge=1, le=100)
    sessions_per_week: int | None = Field(default=None, ge=1, le=14)
    notes: str | None = Field(default=None, max_length=1000)


class AssignmentPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    patient_id: UUID
    doctor_id: UUID
    exercise_code: str
    target_reps: int
    sessions_per_week: int
    notes: str | None
    status: str
    created_at: datetime
    updated_at: datetime
    exercise_name: dict[str, str] | None = None

