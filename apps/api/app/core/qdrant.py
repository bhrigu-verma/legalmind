"""LegalMind India — Qdrant Vector Database Client."""

from typing import Any

from qdrant_client import QdrantClient
from qdrant_client.http.models import (
    Distance,
    FieldCondition,
    Filter,
    MatchValue,
    PointStruct,
    VectorParams,
)

from app.config import get_settings

import structlog

logger = structlog.get_logger()

_client: QdrantClient | None = None


def get_qdrant_client() -> QdrantClient:
    """Get or create the Qdrant client singleton."""
    global _client
    if _client is None:
        settings = get_settings()
        _client = QdrantClient(
            url=settings.qdrant_url,
            api_key=settings.qdrant_api_key or None,
        )
        logger.info("qdrant.connected", url=settings.qdrant_url)
    return _client


async def ensure_collection_exists(
    collection_name: str | None = None,
    vector_size: int = 1024,
) -> None:
    """Create the Qdrant collection if it doesn't exist.

    Args:
        collection_name: Name of the collection. Defaults to settings value.
        vector_size: Dimension of the embeddings. 1024 for multilingual-e5-large.
    """
    settings = get_settings()
    name = collection_name or settings.qdrant_collection
    client = get_qdrant_client()

    collections = client.get_collections().collections
    if not any(c.name == name for c in collections):
        client.create_collection(
            collection_name=name,
            vectors_config=VectorParams(
                size=vector_size,
                distance=Distance.COSINE,
            ),
        )
        logger.info("qdrant.collection_created", collection=name, vector_size=vector_size)


def upsert_vectors(
    points: list[PointStruct],
    collection_name: str | None = None,
) -> None:
    """Upsert vectors into the Qdrant collection.

    Args:
        points: List of PointStruct objects with id, vector, and payload.
        collection_name: Target collection name.
    """
    settings = get_settings()
    name = collection_name or settings.qdrant_collection
    client = get_qdrant_client()

    client.upsert(collection_name=name, points=points)
    logger.info("qdrant.vectors_upserted", count=len(points), collection=name)


def search_vectors(
    query_vector: list[float],
    limit: int = 10,
    org_id: str | None = None,
    contract_id: str | None = None,
    collection_name: str | None = None,
) -> list[dict[str, Any]]:
    """Search for similar vectors with optional metadata filtering.

    Args:
        query_vector: The query embedding vector.
        limit: Number of results to return.
        org_id: Filter by organization ID (multi-tenant isolation).
        contract_id: Filter by specific contract.
        collection_name: Target collection name.

    Returns:
        List of search results with score and payload.
    """
    settings = get_settings()
    name = collection_name or settings.qdrant_collection
    client = get_qdrant_client()

    # Build filter conditions
    conditions = []
    if org_id:
        conditions.append(FieldCondition(key="org_id", match=MatchValue(value=org_id)))
    if contract_id:
        conditions.append(FieldCondition(key="contract_id", match=MatchValue(value=contract_id)))

    query_filter = Filter(must=conditions) if conditions else None

    results = client.search(
        collection_name=name,
        query_vector=query_vector,
        limit=limit,
        query_filter=query_filter,
    )

    return [
        {
            "id": str(r.id),
            "score": r.score,
            "payload": r.payload,
        }
        for r in results
    ]


def delete_vectors_by_contract(
    contract_id: str,
    collection_name: str | None = None,
) -> None:
    """Delete all vectors for a specific contract."""
    settings = get_settings()
    name = collection_name or settings.qdrant_collection
    client = get_qdrant_client()

    client.delete(
        collection_name=name,
        points_selector=Filter(
            must=[FieldCondition(key="contract_id", match=MatchValue(value=contract_id))]
        ),
    )
    logger.info("qdrant.vectors_deleted", contract_id=contract_id, collection=name)
