from fastapi import APIRouter

from app.core.config import get_settings
from app.core.envelope import success_envelope

router = APIRouter()


@router.get(
    "/health",
    summary="Liveness",
    description="Process is up. Suitable for load balancer liveness probes.",
)
async def health() -> dict:
    return success_envelope({"status": "ok"})


@router.get(
    "/ready",
    summary="Readiness",
    description="App config loaded and ready to accept traffic (DB pool configured).",
)
async def ready() -> dict:
    settings = get_settings()
    return success_envelope(
        {
            "status": "ready",
            "environment": settings.environment,
            "database": "sqlite" if settings.is_sqlite else "postgres",
            "pool_size": None if settings.is_sqlite else settings.db_pool_size,
        }
    )
