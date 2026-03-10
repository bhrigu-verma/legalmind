"""LegalMind India — User Repository."""

from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.repositories.base import BaseRepository


class UserRepository(BaseRepository[User]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(User, session)

    async def get_by_email(self, email: str) -> User | None:
        stmt = self._base_query().where(User.email == email)
        result = await self._session.execute(stmt)
        return result.scalar_one_or_none()

    async def get_by_email_and_org(self, email: str, org_id: UUID) -> User | None:
        stmt = (
            self._base_query()
            .where(User.email == email)
            .where(User.organization_id == org_id)
        )
        result = await self._session.execute(stmt)
        return result.scalar_one_or_none()

    async def get_by_google_id(self, google_id: str) -> User | None:
        stmt = self._base_query().where(User.google_oauth_id == google_id)  # type: ignore[attr-defined]
        result = await self._session.execute(stmt)
        return result.scalar_one_or_none()

    async def list_by_org(
        self, org_id: UUID, *, offset: int = 0, limit: int = 20
    ) -> tuple[list[User], int]:
        items, total = await self.get_many(
            offset=offset,
            limit=limit,
            filters=[User.organization_id == org_id],
        )
        return list(items), total
