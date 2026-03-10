"""LegalMind India — Contract Repository."""

from typing import Any, Sequence
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.contract import Contract, ContractVersion
from app.repositories.base import BaseRepository


class ContractRepository(BaseRepository[Contract]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(Contract, session)

    async def get_with_versions(self, id: UUID) -> Contract | None:
        stmt = (
            self._base_query()
            .where(Contract.id == id)
            .options(selectinload(Contract.versions))
        )
        result = await self._session.execute(stmt)
        return result.scalar_one_or_none()

    async def list_by_org(
        self,
        org_id: UUID,
        *,
        offset: int = 0,
        limit: int = 20,
        status: str | None = None,
        contract_type: str | None = None,
        search: str | None = None,
    ) -> tuple[Sequence[Contract], int]:
        filters: list[Any] = [Contract.organization_id == org_id]
        if status:
            filters.append(Contract.status == status)
        if contract_type:
            filters.append(Contract.contract_type == contract_type)
        if search:
            filters.append(Contract.title.ilike(f"%{search}%"))

        return await self.get_many(offset=offset, limit=limit, filters=filters)

    async def get_by_org(self, id: UUID, org_id: UUID) -> Contract | None:
        stmt = (
            self._base_query()
            .where(Contract.id == id)
            .where(Contract.organization_id == org_id)
        )
        result = await self._session.execute(stmt)
        return result.scalar_one_or_none()

    async def count_by_org(self, org_id: UUID) -> int:
        from sqlalchemy import func

        stmt = (
            select(func.count())
            .select_from(Contract)
            .where(Contract.organization_id == org_id)
        )
        if hasattr(Contract, "deleted_at"):
            stmt = stmt.where(Contract.deleted_at.is_(None))  # type: ignore[union-attr]
        result = await self._session.execute(stmt)
        return result.scalar_one()


class ContractVersionRepository(BaseRepository[ContractVersion]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(ContractVersion, session)

    async def get_latest(self, contract_id: UUID) -> ContractVersion | None:
        stmt = (
            select(ContractVersion)
            .where(ContractVersion.contract_id == contract_id)
            .order_by(ContractVersion.version_number.desc())
            .limit(1)
        )
        result = await self._session.execute(stmt)
        return result.scalar_one_or_none()

    async def list_versions(self, contract_id: UUID) -> list[ContractVersion]:
        stmt = (
            select(ContractVersion)
            .where(ContractVersion.contract_id == contract_id)
            .order_by(ContractVersion.version_number.asc())
        )
        result = await self._session.execute(stmt)
        return list(result.scalars().all())
