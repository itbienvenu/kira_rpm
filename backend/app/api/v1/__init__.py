from fastapi import APIRouter

from app.api.v1 import (
    assignments_router,
    auth_router,
    exercises_router,
    health_router,
    patients_router,
    sessions_router,
    validation_router,
)

api_router = APIRouter(prefix="/api/v1")
api_router.include_router(health_router.router, tags=["Health"])
api_router.include_router(auth_router.router, prefix="/auth", tags=["Identity"])
api_router.include_router(patients_router.router, prefix="/patients", tags=["Identity"])
api_router.include_router(exercises_router.router, prefix="/exercises", tags=["Exercise"])
api_router.include_router(assignments_router.router, prefix="/assignments", tags=["Exercise"])
api_router.include_router(sessions_router.router, prefix="/sessions", tags=["Monitoring"])
api_router.include_router(validation_router.router, prefix="/validation", tags=["AI Validation"])
