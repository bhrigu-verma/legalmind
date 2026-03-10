"""LegalMind India — Clause Repository."""

from typing import Sequence
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.clause import Clause
from app.repositories.base import BaseRepository


class ClauseRepository(BaseRepository[Clause]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(Clause, session)

    async def list_by_contract(
        self, contract_id: UUID, *, version_id: UUID | None = None
    ) -> Sequence[Clause]:
        stmt = self._base_query().where(Clause.contract_id == contract_id)
        if version_id:
            stmt = stmt.where(Clause.version_id == version_id)
        stmt = stmt.order_by(Clause.position_start.asc().nullslast())
        result = await self._session.execute(stmt)
        return result.scalars().all()

    async def get_high_risk(
        self, contract_id: UUID, *, threshold: float = 0.7
    ) -> Sequence[Clause]:
        stmt = (
            self._base_query()
            .where(Clause.contract_id == contract_id)
            .where(Clause.risk_score >= threshold)
            .order_by(Clause.risk_score.desc())
        )
        result = await self._session.execute(stmt)
        return result.scalars().all()

    async def bulk_create(self, clauses: list[dict]) -> list[Clause]:
        instances = [Clause(**c) for c in clauses]
        self._session.add_all(instances)
        await self._session.flush()
        for inst in instances:
            await self._session.refresh(inst)
        return instances

    async def delete_by_contract(self, contract_id: UUID) -> int:
        """Hard-delete all clauses for a contract (used on re-analysis)."""
        from sqlalchemy import delete

        stmt = delete(Clause).where(Clause.contract_id == contract_id)
        result = await self._session.execute(stmt)
        return result.rowcount  # type: ignore[return-value]
