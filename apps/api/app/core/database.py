"""LegalMind India — Async Database Engine & Session Management.

Uses SQLAlchemy 2.0 async with asyncpg driver and connection pooling.
"""

from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.pool import NullPool

from app.config import get_settings


def _create_engine():
    settings = get_settings()
    # Use NullPool in testing, QueuePool in production
    pool_class = NullPool if settings.app_env == "development" and settings.database_echo else None

    kwargs = {
        "echo": settings.database_echo,
        "pool_size": settings.database_pool_size,
        "max_overflow": settings.database_max_overflow,
        "pool_pre_ping": True,
        "pool_recycle": 3600,
    }
    if pool_class:
        kwargs = {"echo": settings.database_echo, "poolclass": pool_class}

    return create_async_engine(settings.database_url, **kwargs)


engine = _create_engine()

async_session_factory = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
)


async def get_db_session() -> AsyncGenerator[AsyncSession, None]:
    """FastAPI dependency that yields a database session.

    Commits on success, rolls back on exception, always closes.
    """
    async with async_session_factory() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


@asynccontextmanager
async def get_session_context() -> AsyncGenerator[AsyncSession, None]:
    """Context manager for database sessions outside of FastAPI requests.

    Useful in Celery tasks, scripts, etc.
    """
    async with async_session_factory() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


async def set_tenant_context(session: AsyncSession, org_id: str) -> None:
    """Set PostgreSQL session variable for Row-Level Security.

    This must be called before any query on RLS-protected tables.
    """
    from sqlalchemy import text
    import re

    # Validate org_id is a valid UUID to prevent SQL injection
    uuid_pattern = re.compile(
        r'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$',
        re.IGNORECASE,
    )
    org_id_str = str(org_id)
    if not uuid_pattern.match(org_id_str):
        raise ValueError(f"Invalid org_id format: {org_id_str}")

    # Use parameterized SET via a DO block to avoid direct interpolation
    await session.execute(
        text("SET app.current_org_id = :org_id"),
        {"org_id": org_id_str},
    )
