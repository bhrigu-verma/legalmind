"""LegalMind India — Global Exception Handler Middleware.

Catches all exceptions and returns consistent JSON error responses.
"""

from fastapi import Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import ORJSONResponse
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.responses import Response

from app.core.exceptions import LegalMindError

import structlog

logger = structlog.get_logger()


async def legalmind_exception_handler(request: Request, exc: LegalMindError) -> ORJSONResponse:
    """Handle all LegalMind custom exceptions."""
    logger.warning(
        "api.error",
        error_code=exc.error_code,
        detail=exc.detail,
        path=request.url.path,
        method=request.method,
        **exc.extra,
    )
    return ORJSONResponse(
        status_code=exc.status_code,
        content={
            "error": {
                "code": exc.error_code,
                "message": exc.detail,
                "details": exc.extra if exc.extra else None,
            }
        },
    )


async def validation_exception_handler(request: Request, exc: RequestValidationError) -> ORJSONResponse:
    """Handle Pydantic validation errors with cleaner formatting."""
    errors = []
    for error in exc.errors():
        field = ".".join(str(loc) for loc in error["loc"])
        errors.append({
            "field": field,
            "message": error["msg"],
            "type": error["type"],
        })

    logger.warning("api.validation_error", path=request.url.path, errors=errors)
    return ORJSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "error": {
                "code": "VALIDATION_ERROR",
                "message": "Request validation failed.",
                "details": errors,
            }
        },
    )


async def generic_exception_handler(request: Request, exc: Exception) -> ORJSONResponse:
    """Catch-all handler for unexpected exceptions."""
    logger.exception(
        "api.unhandled_error",
        path=request.url.path,
        method=request.method,
        error=str(exc),
    )
    return ORJSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error": {
                "code": "INTERNAL_ERROR",
                "message": "An unexpected error occurred. Please try again.",
            }
        },
    )


class RequestLoggingMiddleware(BaseHTTPMiddleware):
    """Log every request with timing information."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        import time

        start_time = time.perf_counter()
        response = await call_next(request)
        duration_ms = (time.perf_counter() - start_time) * 1000

        logger.info(
            "api.request",
            method=request.method,
            path=request.url.path,
            status_code=response.status_code,
            duration_ms=round(duration_ms, 2),
            client_ip=request.client.host if request.client else "unknown",
        )
        return response
