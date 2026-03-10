"""LegalMind India — FastAPI Application Factory.

Production-ready ASGI application with proper lifecycle management.
"""

from contextlib import asynccontextmanager
from typing import AsyncGenerator

import structlog
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.middleware.audit import AuditMiddleware
from app.middleware.error_handler import (
    RequestLoggingMiddleware,
    generic_exception_handler,
    legalmind_exception_handler,
    validation_exception_handler,
)
from app.middleware.rate_limit import RateLimitMiddleware

logger = structlog.get_logger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Manage application startup and shutdown."""
    settings = get_settings()
    logger.info("starting_application", environment=settings.environment)

    # Startup: initialize connections
    try:
        from app.core.redis import get_redis

        # Redis health check
        redis = await get_redis()
        await redis.ping()
        logger.info("redis_connected")
    except Exception as exc:
        logger.warning("redis_connection_failed", error=str(exc))

    yield

    # Shutdown: cleanup connections
    logger.info("shutting_down_application")
    try:
        from app.core.redis import close_redis_pool

        await close_redis_pool()
        logger.info("redis_pool_closed")
    except Exception as exc:
        logger.warning("redis_cleanup_failed", error=str(exc))

    try:
        from app.core.database import engine

        await engine.dispose()
        logger.info("database_engine_disposed")
    except Exception as exc:
        logger.warning("database_cleanup_failed", error=str(exc))


def create_app() -> FastAPI:
    """Create and configure the FastAPI application."""
    settings = get_settings()

    app = FastAPI(
        title="LegalMind India API",
        description=(
            "AI-powered Indian legal contract intelligence platform. "
            "Analyzes contracts for risk, compliance (DPDPA 2023, GST, Companies Act), "
            "and provides multilingual support for Indian languages."
        ),
        version="0.1.0",
        docs_url="/docs" if settings.is_development else None,
        redoc_url="/redoc" if settings.is_development else None,
        openapi_url="/openapi.json" if settings.is_development else None,
        lifespan=lifespan,
    )

    # ── Exception Handlers ────────────────────────────────
    from app.core.exceptions import LegalMindError
    from fastapi.exceptions import RequestValidationError

    app.add_exception_handler(LegalMindError, legalmind_exception_handler)
    app.add_exception_handler(RequestValidationError, validation_exception_handler)
    app.add_exception_handler(Exception, generic_exception_handler)

    # ── Middleware (order matters: last added = first executed) ──
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.add_middleware(RequestLoggingMiddleware)
    app.add_middleware(AuditMiddleware)
    app.add_middleware(RateLimitMiddleware)

    # ── Routers ───────────────────────────────────────────
    from app.routers import (
        admin_router,
        analysis_router,
        auth_router,
        billing_router,
        compliance_router,
        contracts_router,
        health_router,
        templates_router,
    )

    api_prefix = "/api/v1"

    # Health routes at root (for k8s probes)
    app.include_router(health_router)

    # API v1 routes
    app.include_router(auth_router, prefix=api_prefix)
    app.include_router(contracts_router, prefix=api_prefix)
    app.include_router(analysis_router, prefix=api_prefix)
    app.include_router(compliance_router, prefix=api_prefix)
    app.include_router(templates_router, prefix=api_prefix)
    app.include_router(billing_router, prefix=api_prefix)
    app.include_router(admin_router, prefix=api_prefix)

    logger.info(
        "application_created",
        environment=settings.environment,
        cors_origins=len(settings.cors_origin_list),
    )

    return app


# ASGI entrypoint
app = create_app()
