"""LegalMind India — Template Service."""

import structlog
from typing import Sequence
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import NotFoundError, TemplateNotFoundError
from app.repositories.template_repo import TemplateRepository
from app.schemas.common import PaginatedResponse
from app.schemas.template import (
    CreateTemplateRequest,
    TemplateDetailResponse,
    TemplateResponse,
)

logger = structlog.get_logger(__name__)


class TemplateService:
    """Contract template management."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session
        self._templates = TemplateRepository(session)

    async def list_templates(
        self,
        org_id: UUID,
        *,
        page: int = 1,
        page_size: int = 20,
        category: str | None = None,
        jurisdiction: str | None = None,
    ) -> PaginatedResponse[TemplateResponse]:
        offset = (page - 1) * page_size
        items, total = await self._templates.list_available(
            org_id,
            offset=offset,
            limit=page_size,
            category=category,
            jurisdiction=jurisdiction,
        )
        responses = [TemplateResponse.model_validate(t) for t in items]
        return PaginatedResponse.create(responses, total, page, page_size)

    async def get_template(
        self, template_id: UUID, *, org_id: UUID
    ) -> TemplateDetailResponse:
        template = await self._templates.get_by_org(template_id, org_id)
        if template is None:
            raise TemplateNotFoundError()
        return TemplateDetailResponse.model_validate(template)

    async def create_template(
        self, req: CreateTemplateRequest, *, org_id: UUID
    ) -> TemplateResponse:
        template = await self._templates.create(
            name=req.name,
            category=req.category,
            jurisdiction=req.jurisdiction,
            state=req.state,
            language=req.language,
            description=req.description,
            template_text=req.template_text,
            clauses_json={},
            applicable_regulations=req.applicable_regulations,
            is_public=False,
            org_id=org_id,
        )
        logger.info("template_created", template_id=str(template.id), org_id=str(org_id))
        return TemplateResponse.model_validate(template)

    async def delete_template(
        self, template_id: UUID, *, org_id: UUID
    ) -> None:
        template = await self._templates.get_by_org(template_id, org_id)
        if template is None:
            raise TemplateNotFoundError()
        if template.is_public:
            raise NotFoundError(detail="Cannot delete public templates.")
        await self._templates.soft_delete(template_id)
        logger.info("template_deleted", template_id=str(template_id))
