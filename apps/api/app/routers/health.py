"""LegalMind India — Health Check Router."""

from fastapi import APIRouter, Depends
from redis.asyncio import Redis

from app.config import get_settings
from app.core.redis import get_redis
from app.schemas.common import HealthStatus

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthStatus)
async def health_check(redis: Redis = Depends(get_redis)) -> HealthStatus:
    """System health endpoint for load balancers / k8s probes."""
    settings = get_settings()
    services: dict[str, str] = {}

    # Check Redis
    try:
        await redis.ping()
        services["redis"] = "ok"
    except Exception:
        services["redis"] = "error"

    # Check database (lightweight)
    try:
        from sqlalchemy import text

        from app.core.database import async_session_factory

        async with async_session_factory() as session:
            await session.execute(text("SELECT 1"))
        services["database"] = "ok"
    except Exception:
        services["database"] = "error"

    overall = "ok" if all(v == "ok" for v in services.values()) else "degraded"

    return HealthStatus(
        status=overall,
        version="0.1.0",
        environment=settings.environment,
        services=services,
    )


@router.get("/ping")
async def ping() -> dict[str, str]:
    """Lightweight liveness probe."""
    return {"status": "pong"}
