"""LegalMind India — Generic Base Repository.

Provides CRUD operations for all models via generics.
"""

from typing import Any, Generic, Sequence, TypeVar
from uuid import UUID

from sqlalchemy import Select, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.base import BaseModel

ModelT = TypeVar("ModelT", bound=BaseModel)


class BaseRepository(Generic[ModelT]):
    """Generic async repository with CRUD + pagination + soft-delete support."""

    def __init__(self, model: type[ModelT], session: AsyncSession) -> None:
        self._model = model
        self._session = session

    # ── helpers ────────────────────────────────────────────
    def _base_query(self) -> Select:
        """Return base query, excluding soft-deleted rows if mixin exists."""
        stmt = select(self._model)
        if hasattr(self._model, "deleted_at"):
            stmt = stmt.where(self._model.deleted_at.is_(None))  # type: ignore[union-attr]
        return stmt

    # ── read ──────────────────────────────────────────────
    async def get_by_id(self, id: UUID) -> ModelT | None:
        stmt = self._base_query().where(self._model.id == id)
        result = await self._session.execute(stmt)
        return result.scalar_one_or_none()

    async def get_many(
        self,
        *,
        offset: int = 0,
        limit: int = 20,
        order_by: Any | None = None,
        filters: list[Any] | None = None,
    ) -> tuple[Sequence[ModelT], int]:
        """Return (items, total_count)."""
        stmt = self._base_query()
        if filters:
            for f in filters:
                stmt = stmt.where(f)

        # total count
        count_stmt = select(func.count()).select_from(stmt.subquery())
        total = (await self._session.execute(count_stmt)).scalar_one()

        # ordering
        if order_by is not None:
            stmt = stmt.order_by(order_by)
        elif hasattr(self._model, "created_at"):
            stmt = stmt.order_by(self._model.created_at.desc())

        stmt = stmt.offset(offset).limit(limit)
        result = await self._session.execute(stmt)
        return result.scalars().all(), total

    async def exists(self, id: UUID) -> bool:
        stmt = select(func.count()).where(self._model.id == id)
        if hasattr(self._model, "deleted_at"):
            stmt = stmt.where(self._model.deleted_at.is_(None))  # type: ignore[union-attr]
        count = (await self._session.execute(stmt)).scalar_one()
        return count > 0

    # ── write ─────────────────────────────────────────────
    async def create(self, **kwargs: Any) -> ModelT:
        instance = self._model(**kwargs)
        self._session.add(instance)
        await self._session.flush()
        await self._session.refresh(instance)
        return instance

    async def update(self, id: UUID, **kwargs: Any) -> ModelT | None:
        instance = await self.get_by_id(id)
        if instance is None:
            return None
        for key, value in kwargs.items():
            if hasattr(instance, key):
                setattr(instance, key, value)
        await self._session.flush()
        await self._session.refresh(instance)
        return instance

    async def soft_delete(self, id: UUID) -> bool:
        """Soft-delete if supported, otherwise hard-delete."""
        from datetime import datetime, timezone
        instance = await self.get_by_id(id)
        if instance is None:
            return False
        if hasattr(instance, "deleted_at"):
            instance.deleted_at = datetime.now(timezone.utc)  # type: ignore[attr-defined]
        else:
            await self._session.delete(instance)
        await self._session.flush()
        return True

    async def hard_delete(self, id: UUID) -> bool:
        instance = await self.get_by_id(id)
        if instance is None:
            return False
        await self._session.delete(instance)
        await self._session.flush()
        return True
