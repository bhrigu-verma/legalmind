"""LegalMind India — Analysis Celery Tasks."""

import structlog

from app.core.celery_app import celery_app

logger = structlog.get_logger(__name__)


@celery_app.task(
    name="tasks.run_analysis",
    bind=True,
    max_retries=2,
    default_retry_delay=30,
    queue="analysis_queue",
)
def run_analysis(self, contract_id: str, org_id: str) -> dict:
    """Run full AI analysis pipeline on a contract.

    Pipeline: Extract clauses → Score risk → Extract entities → Generate suggestions.
    """
    import asyncio

    async def _run():
        from uuid import UUID

        from app.core.database import get_session_context
        from app.repositories.contract_repo import ContractVersionRepository
        from app.services.analysis_service import AnalysisService
        from app.services.document_processor import DocumentProcessor

        async with get_session_context() as session:
            version_repo = ContractVersionRepository(session)
            version = await version_repo.get_latest(UUID(contract_id))

            if version is None:
                return {"status": "error", "message": "No version found"}

            # Get raw text (from version or re-extract)
            raw_text = version.raw_text
            if not raw_text:
                from app.core.storage import download_file

                content = await download_file("contracts", version.file_path)
                raw_text = await DocumentProcessor.extract_text(content, version.mime_type)

            if not raw_text:
                return {"status": "error", "message": "No text to analyze"}

            try:
                svc = AnalysisService(session)
                clauses = await svc.extract_clauses(
                    UUID(contract_id),
                    org_id=UUID(org_id),
                    raw_text=raw_text,
                )
                logger.info(
                    "analysis_completed",
                    contract_id=contract_id,
                    clauses=len(clauses),
                )
                return {"status": "success", "clauses_extracted": len(clauses)}
            except Exception as exc:
                logger.error("analysis_failed", error=str(exc))
                raise self.retry(exc=exc)

    return asyncio.get_event_loop().run_until_complete(_run())


@celery_app.task(
    name="tasks.generate_embeddings",
    bind=True,
    max_retries=2,
    default_retry_delay=60,
    queue="analysis_queue",
)
def generate_embeddings(self, contract_id: str, org_id: str) -> dict:
    """Generate vector embeddings for contract clauses and store in Qdrant.

    Uses sentence-transformers (free, local model).
    """
    import asyncio

    async def _run():
        from uuid import UUID

        from app.core.database import get_session_context
        from app.core.qdrant import upsert_vectors
        from app.repositories.clause_repo import ClauseRepository

        async with get_session_context() as session:
            clause_repo = ClauseRepository(session)
            clauses = await clause_repo.list_by_contract(UUID(contract_id))

            if not clauses:
                return {"status": "skip", "message": "No clauses to embed"}

            try:
                from sentence_transformers import SentenceTransformer

                model = SentenceTransformer("all-MiniLM-L6-v2")
                texts = [c.text for c in clauses if c.text]
                embeddings = model.encode(texts, normalize_embeddings=True)

                points = []
                for clause, embedding in zip(clauses, embeddings):
                    if clause.text:
                        points.append(
                            {
                                "id": str(clause.id),
                                "vector": embedding.tolist(),
                                "payload": {
                                    "contract_id": contract_id,
                                    "org_id": org_id,
                                    "clause_type": clause.clause_type,
                                    "text": clause.text[:500],
                                    "risk_score": clause.risk_score,
                                },
                            }
                        )

                await upsert_vectors("clauses", points)

                logger.info(
                    "embeddings_generated",
                    contract_id=contract_id,
                    count=len(points),
                )
                return {"status": "success", "embeddings": len(points)}
            except Exception as exc:
                logger.error("embedding_generation_failed", error=str(exc))
                raise self.retry(exc=exc)

    return asyncio.get_event_loop().run_until_complete(_run())
