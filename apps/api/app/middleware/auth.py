"""LegalMind India — Authentication Middleware.

Extracts and validates JWT from Authorization header.
Provides current_user dependency for route handlers.
"""

from typing import Annotated
from uuid import UUID

from fastapi import Depends, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.core.constants import ROLE_HIERARCHY, UserRole
from app.core.exceptions import AuthenticationError, InsufficientPermissionsError
from app.core.security import verify_access_token

import structlog

logger = structlog.get_logger()

security_scheme = HTTPBearer(auto_error=False)


class CurrentUser:
    """Represents the authenticated user extracted from JWT."""

    __slots__ = ("id", "org_id", "role")

    def __init__(self, user_id: UUID, org_id: UUID, role: str) -> None:
        self.id = user_id
        self.org_id = org_id
        self.role = role

    def has_role(self, minimum_role: UserRole) -> bool:
        """Check if user's role meets the minimum required level."""
        user_level = ROLE_HIERARCHY.get(UserRole(self.role), 0)
        required_level = ROLE_HIERARCHY.get(minimum_role, 0)
        return user_level >= required_level


async def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(security_scheme)],
) -> CurrentUser:
    """FastAPI dependency that extracts and validates the current user from JWT.

    Usage in routes:
        @router.get("/endpoint")
        async def my_endpoint(user: CurrentUser = Depends(get_current_user)):
            ...

    Raises:
        AuthenticationError: If no token provided or token is invalid.
    """
    if credentials is None:
        raise AuthenticationError(detail="Authorization header is missing.")

    payload = verify_access_token(credentials.credentials)

    try:
        user_id = UUID(payload["sub"])
        org_id = UUID(payload["org_id"])
        role = payload["role"]
    except (KeyError, ValueError) as e:
        raise AuthenticationError(detail=f"Invalid token payload: {e}")

    return CurrentUser(user_id=user_id, org_id=org_id, role=role)


def require_role(minimum_role: UserRole):
    """Dependency factory that enforces a minimum role level.

    Usage:
        @router.post("/admin-action")
        async def admin_action(
            user: CurrentUser = Depends(require_role(UserRole.ADMIN))
        ):
            ...
    """

    async def _check_role(
        user: Annotated[CurrentUser, Depends(get_current_user)],
    ) -> CurrentUser:
        if not user.has_role(minimum_role):
            raise InsufficientPermissionsError(
                detail=f"This action requires at least '{minimum_role}' role."
            )
        return user

    return _check_role


# Convenient type aliases for route dependencies
AuthenticatedUser = Annotated[CurrentUser, Depends(get_current_user)]
AdminUser = Annotated[CurrentUser, Depends(require_role(UserRole.ADMIN))]
OwnerUser = Annotated[CurrentUser, Depends(require_role(UserRole.OWNER))]
ReviewerUser = Annotated[CurrentUser, Depends(require_role(UserRole.REVIEWER))]
