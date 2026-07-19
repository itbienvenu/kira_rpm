from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import AuthException
from app.core.security import decode_access_token, parse_user_id
from app.db.models import User
from app.db.session import get_db
from app.repositories.assignment_repository import AssignmentRepository
from app.repositories.pose_library_repository import PoseLibraryRepository
from app.repositories.session_repository import SessionRepository
from app.repositories.user_repository import UserRepository
from app.services.assignment_service import AssignmentService
from app.services.auth_service import AuthService
from app.services.exercise_catalog_service import ExerciseCatalogService
from app.services.patient_directory_service import PatientDirectoryService
from app.services.session_service import SessionService

bearer_scheme = HTTPBearer(auto_error=False)


async def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: AsyncSession = Depends(get_db),
) -> User:
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise AuthException(error_code="MISSING_TOKEN", message="Authorization Bearer token required")
    payload = decode_access_token(credentials.credentials)
    user_id = parse_user_id(str(payload["sub"]))
    user = await UserRepository(db).get_by_id(user_id)
    if user is None or not user.is_active:
        raise AuthException(error_code="INVALID_TOKEN", message="User not found or inactive")
    return user


def get_auth_service(db: AsyncSession = Depends(get_db)) -> AuthService:
    return AuthService(UserRepository(db))


def get_exercise_catalog_service() -> ExerciseCatalogService:
    return ExerciseCatalogService(PoseLibraryRepository())


def get_session_service(db: AsyncSession = Depends(get_db)) -> SessionService:
    return SessionService(SessionRepository(db), PoseLibraryRepository(), UserRepository(db))


def get_patient_directory_service(
    db: AsyncSession = Depends(get_db),
) -> PatientDirectoryService:
    return PatientDirectoryService(UserRepository(db))


def get_assignment_service(db: AsyncSession = Depends(get_db)) -> AssignmentService:
    return AssignmentService(
        AssignmentRepository(db),
        UserRepository(db),
        PoseLibraryRepository(),
    )
