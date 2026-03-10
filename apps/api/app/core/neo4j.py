"""LegalMind India — Neo4j Graph Database Client."""

from contextlib import asynccontextmanager
from collections.abc import AsyncGenerator
from typing import Any

from neo4j import AsyncDriver, AsyncGraphDatabase, AsyncSession as Neo4jSession

from app.config import get_settings

import structlog

logger = structlog.get_logger()

_driver: AsyncDriver | None = None


async def get_neo4j_driver() -> AsyncDriver:
    """Get or create the Neo4j async driver singleton."""
    global _driver
    if _driver is None:
        settings = get_settings()
        _driver = AsyncGraphDatabase.driver(
            settings.neo4j_uri,
            auth=(settings.neo4j_user, settings.neo4j_password),
        )
        # Verify connectivity
        await _driver.verify_connectivity()
        logger.info("neo4j.connected", uri=settings.neo4j_uri)
    return _driver


async def close_neo4j_driver() -> None:
    """Close the Neo4j driver on application shutdown."""
    global _driver
    if _driver is not None:
        await _driver.close()
        _driver = None
        logger.info("neo4j.disconnected")


@asynccontextmanager
async def get_neo4j_session() -> AsyncGenerator[Neo4jSession, None]:
    """Get a Neo4j session for executing queries."""
    driver = await get_neo4j_driver()
    async with driver.session() as session:
        yield session


async def run_cypher(
    query: str,
    parameters: dict[str, Any] | None = None,
) -> list[dict[str, Any]]:
    """Execute a Cypher query and return results as a list of dicts.

    Args:
        query: Cypher query string.
        parameters: Query parameters.

    Returns:
        List of record dictionaries.
    """
    async with get_neo4j_session() as session:
        result = await session.run(query, parameters or {})
        records = await result.data()
        return records


async def run_cypher_write(
    query: str,
    parameters: dict[str, Any] | None = None,
) -> None:
    """Execute a write Cypher query (CREATE, MERGE, DELETE)."""
    async with get_neo4j_session() as session:
        await session.run(query, parameters or {})
