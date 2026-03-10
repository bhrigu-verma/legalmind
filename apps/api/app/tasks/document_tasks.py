"""LegalMind India — Document Processing Celery Tasks."""

import structlog
from celery import shared_task

from app.core.celery_app import celery_app

logger = structlog.get_logger(__name__)


@celery_app.task(
    name="tasks.process_document",
    bind=True,
    max_retries=3,
    default_retry_delay=60,
    queue="document_queue",
)
def process_document(self, contract_id: str, org_id: str) -> dict:
    """Extract text from an uploaded contract document.

    Pipeline: Download file → Detect type → Extract text → Store raw text → Update status.
    """
    import asyncio

    async def _run():
        from uuid import UUID

        from app.core.database import get_session_context
        from app.core.storage import download_file
        from app.repositories.contract_repo import ContractRepository, ContractVersionRepository
        from app.services.document_processor import DocumentProcessor

        async with get_session_context() as session:
            contract_repo = ContractRepository(session)
            version_repo = ContractVersionRepository(session)

            contract = await contract_repo.get_by_org(UUID(contract_id), UUID(org_id))
            if contract is None:
                logger.error("contract_not_found_for_processing", contract_id=contract_id)
                return {"status": "error", "message": "Contract not found"}

            # Get latest version
            version = await version_repo.get_latest(UUID(contract_id))
            if version is None:
                return {"status": "error", "message": "No version found"}

            # Download and extract
            try:
                content = await download_file("contracts", version.file_path)
                raw_text = await DocumentProcessor.extract_text(content, version.mime_type)

                # Store raw text in version
                version.raw_text = raw_text
                contract.status = "processing"
                await session.flush()

                logger.info(
                    "document_processed",
                    contract_id=contract_id,
                    text_length=len(raw_text),
                )
                return {"status": "success", "text_length": len(raw_text)}
            except Exception as exc:
                contract.status = "failed"
                await session.flush()
                logger.error("document_processing_failed", error=str(exc))
                raise self.retry(exc=exc)

    return asyncio.get_event_loop().run_until_complete(_run())


@celery_app.task(
    name="tasks.ocr_document",
    bind=True,
    max_retries=2,
    default_retry_delay=120,
    queue="document_queue",
)
def ocr_document(self, contract_id: str, org_id: str) -> dict:
    """OCR a scanned document using Tesseract.

    Triggered when initial text extraction yields empty content.
    """
    logger.info("ocr_task_triggered", contract_id=contract_id)
    # This will be handled by the process_document task's fallback OCR path
    return process_document(contract_id, org_id)
