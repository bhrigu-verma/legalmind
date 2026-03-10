"""LegalMind India — Template Repository."""

from typing import Any, Sequence
from uuid import UUID

from sqlalchemy import or_
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.template import ContractTemplate
from app.repositories.base import BaseRepository


class TemplateRepository(BaseRepository[ContractTemplate]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(ContractTemplate, session)

    async def list_available(
        self,
        org_id: UUID,
        *,
        offset: int = 0,
        limit: int = 20,
        category: str | None = None,
        jurisdiction: str | None = None,
    ) -> tuple[Sequence[ContractTemplate], int]:
        """List templates: public OR belonging to the org."""
        filters: list[Any] = [
            or_(
                ContractTemplate.is_public == True,  # noqa: E712
                ContractTemplate.org_id == org_id,
            )
        ]
        if category:
            filters.append(ContractTemplate.category == category)
        if jurisdiction:
            filters.append(ContractTemplate.jurisdiction == jurisdiction)

        return await self.get_many(offset=offset, limit=limit, filters=filters)

    async def get_by_org(self, id: UUID, org_id: UUID) -> ContractTemplate | None:
        """Get a template if it's public or belongs to the org."""
        from sqlalchemy import select

        stmt = (
            self._base_query()
            .where(ContractTemplate.id == id)
            .where(
                or_(
                    ContractTemplate.is_public == True,  # noqa: E712
                    ContractTemplate.org_id == org_id,
                )
            )
        )
        result = await self._session.execute(stmt)
        return result.scalar_one_or_none()
