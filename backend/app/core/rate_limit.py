import time
from collections import defaultdict, deque

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse, Response

from app.core.config import get_settings

_EXEMPT_SUFFIXES = ("/health", "/ready", "/docs", "/openapi.json", "/redoc")


class RateLimitMiddleware(BaseHTTPMiddleware):
    """In-process rate limiter. Use Redis-backed limits behind multiple workers in production."""

    def __init__(self, app) -> None:
        super().__init__(app)
        self._hits: dict[str, deque[float]] = defaultdict(deque)

    async def dispatch(self, request: Request, call_next) -> Response:
        settings = get_settings()
        if not settings.rate_limit_enabled:
            return await call_next(request)

        path = request.url.path
        if any(path.endswith(suffix) for suffix in _EXEMPT_SUFFIXES):
            return await call_next(request)

        client = request.client.host if request.client else "unknown"
        now = time.monotonic()

        if path.endswith("/auth/login") and request.method == "POST":
            key = f"login:{client}"
            window = 15 * 60
            limit = settings.rate_limit_login_per_15min
        else:
            key = f"api:{client}"
            window = 60
            limit = settings.rate_limit_api_per_minute

        bucket = self._hits[key]
        while bucket and now - bucket[0] > window:
            bucket.popleft()
        if len(bucket) >= limit:
            return JSONResponse(
                status_code=429,
                content={
                    "success": False,
                    "error_code": "RATE_LIMIT_EXCEEDED",
                    "message": "Too many requests. Try again later.",
                    "details": {"limit": limit, "window_seconds": window},
                },
            )
        bucket.append(now)
        return await call_next(request)
