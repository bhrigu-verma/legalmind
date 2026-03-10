"""LegalMind India — Admin Router.

Endpoints for org admins / owners to manage users, view audit logs, etc.
"""

from uuid import UUID

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db_session
from app.middleware.auth import AdminUser
from app.repositories.user_repo import UserRepository
from app.schemas.auth import UserResponse
from app.schemas.common import MessageResponse, PaginatedResponse

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/users", response_model=PaginatedResponse[UserResponse])
async def list_org_users(
    current_user: AdminUser,
    session: AsyncSession = Depends(get_db_session),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
):
    """List all users in the current organization (admin/owner only)."""
    repo = UserRepository(session)
    offset = (page - 1) * page_size
    users, total = await repo.list_by_org(current_user.org_id, offset=offset, limit=page_size)

    # Build responses — we need org name
    from app.repositories.organization_repo import OrganizationRepository

    org_repo = OrganizationRepository(session)
    org = await org_repo.get_by_id(current_user.org_id)
    org_name = org.name if org else "Unknown"

    items = [
        UserResponse(
            id=u.id,
            email=u.email,
            name=u.name,
            role=u.role,
            preferred_language=u.preferred_language,
            avatar_url=u.avatar_url,
            is_email_verified=u.is_email_verified,
            organization_id=u.organization_id,
            organization_name=org_name,
            created_at=u.created_at,
        )
        for u in users
    ]
    return PaginatedResponse.create(items, total, page, page_size)


@router.patch("/users/{user_id}/role", response_model=MessageResponse)
async def update_user_role(
    user_id: UUID,
    current_user: AdminUser,
    session: AsyncSession = Depends(get_db_session),
    role: str = Query(..., pattern=r"^(admin|reviewer|analyst|viewer)$"),
):
    """Update a user's role (admin/owner only). Cannot change owner role."""
    repo = UserRepository(session)
    user = await repo.get_by_id(user_id)
    if user is None or user.organization_id != current_user.org_id:
        from app.core.exceptions import UserNotFoundError
        raise UserNotFoundError()

    if user.role == "owner":
        from app.core.exceptions import InsufficientPermissionsError
        raise InsufficientPermissionsError(detail="Cannot change owner's role.")

    await repo.update(user_id, role=role)
    return MessageResponse(message=f"User role updated to {role}.")


@router.delete("/users/{user_id}", response_model=MessageResponse)
async def deactivate_user(
    user_id: UUID,
    current_user: AdminUser,
    session: AsyncSession = Depends(get_db_session)
):
    """Deactivate a user (admin/owner only)."""
    repo = UserRepository(session)
    user = await repo.get_by_id(user_id)
    if user is None or user.organization_id != current_user.org_id:
        from app.core.exceptions import UserNotFoundError
        raise UserNotFoundError()

    if user.id == current_user.id:
        from app.core.exceptions import ValidationError
        raise ValidationError(detail="Cannot deactivate yourself.")

    await repo.update(user_id, is_active=False)
    return MessageResponse(message="User deactivated.")
