"""LegalMind India — Compliance Repository."""

from typing import Sequence
from uuid import UUID

from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.compliance import ComplianceCheck
from app.repositories.base import BaseRepository


class ComplianceRepository(BaseRepository[ComplianceCheck]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(ComplianceCheck, session)

    async def list_by_contract(self, contract_id: UUID) -> Sequence[ComplianceCheck]:
        stmt = (
            self._base_query()
            .where(ComplianceCheck.contract_id == contract_id)
            .order_by(ComplianceCheck.checked_at.desc())
        )
        result = await self._session.execute(stmt)
        return result.scalars().all()

    async def list_by_regulation(
        self, contract_id: UUID, regulation: str
    ) -> Sequence[ComplianceCheck]:
        stmt = (
            self._base_query()
            .where(ComplianceCheck.contract_id == contract_id)
            .where(ComplianceCheck.regulation == regulation)
        )
        result = await self._session.execute(stmt)
        return result.scalars().all()

    async def get_non_compliant(self, contract_id: UUID) -> Sequence[ComplianceCheck]:
        stmt = (
            self._base_query()
            .where(ComplianceCheck.contract_id == contract_id)
            .where(ComplianceCheck.status == "non_compliant")
        )
        result = await self._session.execute(stmt)
        return result.scalars().all()

    async def delete_by_contract(self, contract_id: UUID) -> int:
        stmt = delete(ComplianceCheck).where(ComplianceCheck.contract_id == contract_id)
        result = await self._session.execute(stmt)
        return result.rowcount  # type: ignore[return-value]
