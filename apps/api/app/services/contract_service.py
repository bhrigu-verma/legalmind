"""LegalMind India — Contract Service.

Handles contract upload, metadata management, and version tracking.
"""

from __future__ import annotations

import hashlib
import structlog
from typing import Sequence
from uuid import UUID

from fastapi import UploadFile
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.constants import ContractStatus
from app.core.exceptions import (
    ContractNotFoundError,
    QuotaExceededError,
    ValidationError,
)
from app.core.storage import (
    compute_file_hash,
    generate_object_path,
    get_storage_client,
)
from app.repositories.contract_repo import ContractRepository, ContractVersionRepository
from app.repositories.organization_repo import OrganizationRepository
from app.schemas.contract import (
    ContractListResponse,
    ContractResponse,
    ContractUpdateRequest,
    ContractUploadRequest,
    ContractVersionResponse,
)
from app.schemas.common import PaginatedResponse

logger = structlog.get_logger(__name__)

# Tier → max contracts
TIER_LIMITS = {
    "starter": 25,
    "professional": 200,
    "business": 1000,
    "enterprise": 999_999,
}

ALLOWED_MIME_TYPES = {
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/msword",
    "text/plain",
}

MAX_FILE_SIZE = 50 * 1024 * 1024  # 50 MB


class ContractService:
    """Business logic for contracts."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session
        self._contracts = ContractRepository(session)
        self._versions = ContractVersionRepository(session)
        self._orgs = OrganizationRepository(session)

    # ── Upload ────────────────────────────────────────────
    async def upload(
        self,
        file: UploadFile,
        metadata: ContractUploadRequest,
        *,
        org_id: UUID,
        user_id: UUID,
    ) -> ContractResponse:
        """Upload a contract file and create the first version."""

        # Validate mime type
        if file.content_type not in ALLOWED_MIME_TYPES:
            raise ValidationError(
                detail=f"Unsupported file type: {file.content_type}. Allowed: PDF, DOCX, DOC, TXT.",
            )

        # Check quota
        org = await self._orgs.get_by_id(org_id)
        if org is None:
            raise ValidationError(detail="Organization not found.")

        current_count = await self._contracts.count_by_org(org_id)
        limit = TIER_LIMITS.get(org.subscription_tier, 25)
        if current_count >= limit:
            raise QuotaExceededError(
                detail=f"Contract limit reached ({limit}). Upgrade your plan.",
            )

        # Read file content
        content = await file.read()
        if len(content) > MAX_FILE_SIZE:
            raise ValidationError(detail="File size exceeds 50 MB limit.")

        file_hash = hashlib.sha256(content).hexdigest()

        # Upload to MinIO
        import io
        object_path = generate_object_path(
            org_id=str(org_id),
            filename=file.filename or "contract",
        )
        storage = get_storage_client()
        from app.config import get_settings
        settings = get_settings()
        try:
            storage.put_object(
                bucket_name=settings.minio_bucket,
                object_name=object_path,
                data=io.BytesIO(content),
                length=len(content),
                content_type=file.content_type or "application/octet-stream",
            )
        except Exception as exc:
            logger.warning("storage_upload_failed", error=str(exc))
            # Don't block contract creation if MinIO is unavailable in dev

        # Create contract record
        contract = await self._contracts.create(
            title=metadata.title,
            contract_type=metadata.contract_type,
            jurisdiction=metadata.jurisdiction,
            governing_law="Indian Contract Act, 1872",
            state=metadata.state,
            language=metadata.language,
            status=ContractStatus.UPLOADED,
            effective_date=metadata.effective_date,
            expiry_date=metadata.expiry_date,
            total_value=metadata.total_value,
            currency=metadata.currency,
            organization_id=org_id,
            uploaded_by=user_id,
            current_version=1,
            extra_metadata={"tags": metadata.tags} if metadata.tags else None,
        )

        # Create version 1
        await self._versions.create(
            contract_id=contract.id,
            version_number=1,
            file_path=object_path,
            file_hash=file_hash,
            file_size_bytes=len(content),
            mime_type=file.content_type or "application/octet-stream",
            created_by=user_id,
        )

        logger.info(
            "contract_uploaded",
            contract_id=str(contract.id),
            org_id=str(org_id),
            file_type=file.content_type,
        )

        return ContractResponse.model_validate(contract)

    # ── Read ──────────────────────────────────────────────
    async def get(self, contract_id: UUID, *, org_id: UUID) -> ContractResponse:
        contract = await self._contracts.get_by_org(contract_id, org_id)
        if contract is None:
            raise ContractNotFoundError()
        return ContractResponse.model_validate(contract)

    async def list(
        self,
        org_id: UUID,
        *,
        page: int = 1,
        page_size: int = 20,
        status: str | None = None,
        contract_type: str | None = None,
        search: str | None = None,
    ) -> PaginatedResponse[ContractListResponse]:
        offset = (page - 1) * page_size
        items, total = await self._contracts.list_by_org(
            org_id,
            offset=offset,
            limit=page_size,
            status=status,
            contract_type=contract_type,
            search=search,
        )
        contract_items = [ContractListResponse.model_validate(c) for c in items]
        return PaginatedResponse.create(contract_items, total, page, page_size)

    # ── Update ────────────────────────────────────────────
    async def update(
        self,
        contract_id: UUID,
        req: ContractUpdateRequest,
        *,
        org_id: UUID,
    ) -> ContractResponse:
        contract = await self._contracts.get_by_org(contract_id, org_id)
        if contract is None:
            raise ContractNotFoundError()

        update_data = req.model_dump(exclude_unset=True)
        if update_data:
            updated = await self._contracts.update(contract_id, **update_data)
            return ContractResponse.model_validate(updated)
        return ContractResponse.model_validate(contract)

    # ── Delete ────────────────────────────────────────────
    async def delete(self, contract_id: UUID, *, org_id: UUID) -> None:
        contract = await self._contracts.get_by_org(contract_id, org_id)
        if contract is None:
            raise ContractNotFoundError()

        await self._contracts.soft_delete(contract_id)
        logger.info("contract_deleted", contract_id=str(contract_id))

    # ── Versions ──────────────────────────────────────────
    async def list_versions(
        self, contract_id: UUID, *, org_id: UUID
    ) -> list[ContractVersionResponse]:
        contract = await self._contracts.get_by_org(contract_id, org_id)
        if contract is None:
            raise ContractNotFoundError()

        versions = await self._versions.list_versions(contract_id)
        return [ContractVersionResponse.model_validate(v) for v in versions]
