from datetime import UTC, datetime, timedelta
from typing import Any
from uuid import UUID

import anyio
from jose import JWTError, jwt
from passlib.context import CryptContext

from app.core.config import get_settings
from app.core.exceptions import AuthException

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


async def hash_password(password: str) -> str:
    # bcrypt is CPU-bound — keep the event loop free for concurrent requests
    return await anyio.to_thread.run_sync(pwd_context.hash, password)


async def verify_password(plain: str, hashed: str) -> bool:
    return await anyio.to_thread.run_sync(pwd_context.verify, plain, hashed)


def create_access_token(*, subject: str, role: str, expires_minutes: int | None = None) -> str:
    settings = get_settings()
    minutes = expires_minutes if expires_minutes is not None else settings.jwt_access_minutes
    payload = {
        "sub": subject,
        "role": role,
        "type": "access",
        "exp": datetime.now(UTC) + timedelta(minutes=minutes),
    }
    return jwt.encode(payload, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)


def create_refresh_token(*, subject: str, role: str) -> str:
    settings = get_settings()
    payload = {
        "sub": subject,
        "role": role,
        "type": "refresh",
        "exp": datetime.now(UTC) + timedelta(days=settings.jwt_refresh_days),
    }
    return jwt.encode(payload, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)


def decode_token(token: str, *, expected_type: str) -> dict[str, Any]:
    settings = get_settings()
    try:
        payload = jwt.decode(token, settings.jwt_secret_key, algorithms=[settings.jwt_algorithm])
    except JWTError as exc:
        raise AuthException(
            error_code="INVALID_TOKEN",
            message="Token is missing or invalid",
        ) from exc
    if payload.get("type") != expected_type:
        raise AuthException(error_code="INVALID_TOKEN", message="Token is missing or invalid")
    return payload


def decode_access_token(token: str) -> dict[str, Any]:
    return decode_token(token, expected_type="access")


def decode_refresh_token(token: str) -> dict[str, Any]:
    return decode_token(token, expected_type="refresh")


def parse_user_id(subject: str) -> UUID:
    try:
        return UUID(subject)
    except ValueError as exc:
        raise AuthException(error_code="INVALID_TOKEN", message="Token subject is invalid") from exc
