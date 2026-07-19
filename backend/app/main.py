import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse

from app.api.v1 import api_router
from app.core.config import get_settings
from app.core.exceptions import KiraBaseException
from app.core.logging_config import setup_logging
from app.core.rate_limit import RateLimitMiddleware
from app.db.session import init_db

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_: FastAPI):
    settings = get_settings()
    setup_logging(settings.log_level)
    await init_db()
    logger.info("Kira RPM API started environment=%s", settings.environment)
    yield


def create_app() -> FastAPI:
    settings = get_settings()
    application = FastAPI(
        title="Kira RPM API",
        version="0.1.0",
        description=(
            "Remote Patient Monitoring API for telerehabilitation. "
            "Accepts landmark/angle session data only — never video. "
            "Contract-first for mobile and doctor dashboard."
        ),
        lifespan=lifespan,
    )
    application.add_middleware(GZipMiddleware, minimum_size=500)
    application.add_middleware(RateLimitMiddleware)
    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    application.include_router(api_router)

    @application.exception_handler(KiraBaseException)
    async def kira_exception_handler(_: Request, exc: KiraBaseException) -> JSONResponse:
        logger.error(
            "Error [%s]: %s | Details: %s",
            exc.error_code,
            exc.message,
            exc.details,
        )
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "success": False,
                "error_code": exc.error_code,
                "message": exc.message,
                "details": exc.details,
            },
        )

    @application.exception_handler(RequestValidationError)
    async def validation_exception_handler(
        _: Request, exc: RequestValidationError
    ) -> JSONResponse:
        return JSONResponse(
            status_code=400,
            content={
                "success": False,
                "error_code": "VALIDATION_ERROR",
                "message": "Request validation failed",
                "details": {"errors": exc.errors()},
            },
        )

    return application


app = create_app()
