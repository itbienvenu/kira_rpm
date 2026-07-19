from uuid import UUID

from app.core.exceptions import AuthException, ClinicalException, ForbiddenException
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_refresh_token,
    hash_password,
    parse_user_id,
    verify_password,
)
from app.db.models import User, UserRole
from app.repositories.user_repository import UserRepository
from app.schemas.dtos import LoginRequest, RefreshRequest, RegisterRequest, TokenResponse, UserPublic


class AuthService:
    def __init__(self, users: UserRepository) -> None:
        self._users = users

    async def register(self, body: RegisterRequest) -> TokenResponse:
        try:
            role = UserRole(body.role.upper())
        except ValueError as exc:
            raise ClinicalException(
                error_code="INVALID_ROLE",
                message="Role must be PATIENT, DOCTOR, or ADMIN",
                details={"role": body.role},
            ) from exc

        existing = await self._users.get_by_email(body.email.lower())
        if existing:
            raise ClinicalException(
                error_code="EMAIL_EXISTS",
                message="An account with this email already exists",
            )

        assigned_doctor_id = body.assigned_doctor_id
        if assigned_doctor_id is not None:
            doctor = await self._users.get_by_id(assigned_doctor_id)
            if doctor is None or doctor.role != UserRole.DOCTOR:
                raise ClinicalException(
                    error_code="INVALID_DOCTOR",
                    message="assigned_doctor_id must reference an active doctor",
                )

        user = await self._users.create(
            email=body.email.lower(),
            password_hash=await hash_password(body.password),
            full_name=body.full_name,
            role=role,
            assigned_doctor_id=assigned_doctor_id if role == UserRole.PATIENT else None,
        )
        return self._token_for(user)

    async def login(self, body: LoginRequest) -> TokenResponse:
        user = await self._users.get_by_email(body.email.lower())
        if user is None or not await verify_password(body.password, user.password_hash):
            raise AuthException(
                error_code="INVALID_CREDENTIALS",
                message="Email or password is incorrect",
            )
        if not user.is_active:
            raise AuthException(
                error_code="ACCOUNT_DISABLED",
                message="Account is disabled",
            )
        return self._token_for(user)

    async def refresh(self, body: RefreshRequest) -> TokenResponse:
        payload = decode_refresh_token(body.refresh_token)
        user_id = parse_user_id(str(payload["sub"]))
        user = await self._users.get_by_id(user_id)
        if user is None or not user.is_active:
            raise AuthException(error_code="INVALID_TOKEN", message="User not found or inactive")
        return self._token_for(user)

    def to_public(self, user: User) -> UserPublic:
        return UserPublic(
            id=user.id,
            email=user.email,
            full_name=user.full_name,
            role=user.role.value,
            assigned_doctor_id=user.assigned_doctor_id,
        )

    def _token_for(self, user: User) -> TokenResponse:
        return TokenResponse(
            access_token=create_access_token(subject=str(user.id), role=user.role.value),
            refresh_token=create_refresh_token(subject=str(user.id), role=user.role.value),
            role=user.role.value,
            user_id=user.id,
        )
