"""LegalMind India — Redis Connection Pool."""

from redis.asyncio import ConnectionPool, Redis

from app.config import get_settings

_pool: ConnectionPool | None = None


def get_redis_pool() -> ConnectionPool:
    """Get or create the Redis connection pool (singleton)."""
    global _pool
    if _pool is None:
        settings = get_settings()
        _pool = ConnectionPool.from_url(
            settings.redis_url,
            max_connections=settings.redis_max_connections,
            decode_responses=True,
        )
    return _pool


async def get_redis() -> Redis:  # type: ignore[type-arg]
    """FastAPI dependency that yields a Redis client."""
    pool = get_redis_pool()
    return Redis(connection_pool=pool)


async def close_redis_pool() -> None:
    """Close the Redis connection pool on shutdown."""
    global _pool
    if _pool is not None:
        await _pool.aclose()
        _pool = None
