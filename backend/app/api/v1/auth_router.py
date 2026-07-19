from fastapi import APIRouter, Depends

from app.api.deps import get_auth_service, get_current_user
from app.core.envelope import success_envelope
from app.db.models import User
from app.schemas.dtos import LoginRequest, RefreshRequest, RegisterRequest
from app.services.auth_service import AuthService

router = APIRouter()


@router.post(
    "/register",
    summary="Register user",
    description="Create a PATIENT, DOCTOR, or ADMIN account and return JWT access + refresh tokens.",
)
async def register(
    body: RegisterRequest,
    service: AuthService = Depends(get_auth_service),
) -> dict:
    token = await service.register(body)
    return success_envelope(token.model_dump(mode="json"))


@router.post(
    "/login",
    summary="Login",
    description="Authenticate with email/password. Rate-limited per IP.",
)
async def login(
    body: LoginRequest,
    service: AuthService = Depends(get_auth_service),
) -> dict:
    token = await service.login(body)
    return success_envelope(token.model_dump(mode="json"))


@router.post(
    "/refresh",
    summary="Refresh access token",
    description="Exchange a valid refresh token for a new access + refresh pair.",
)
async def refresh(
    body: RefreshRequest,
    service: AuthService = Depends(get_auth_service),
) -> dict:
    token = await service.refresh(body)
    return success_envelope(token.model_dump(mode="json"))


@router.get(
    "/me",
    summary="Current user",
    description="Return the authenticated user's public profile.",
)
async def me(
    current_user: User = Depends(get_current_user),
    service: AuthService = Depends(get_auth_service),
) -> dict:
    return success_envelope(service.to_public(current_user).model_dump(mode="json"))
