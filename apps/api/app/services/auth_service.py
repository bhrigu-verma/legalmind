"""LegalMind India — Auth Service.

Handles registration, login, JWT management, Google OAuth.
"""

import re
import secrets
import structlog
from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.core.constants import SubscriptionTier, UserRole
from app.core.exceptions import (
    AuthenticationError,
    DuplicateError,
    InvalidTokenError,
    NotFoundError,
    UserNotFoundError,
)
from app.core.security import (
    create_access_token,
    create_refresh_token,
    hash_password,
    verify_access_token,
    verify_password,
    verify_refresh_token,
)
from app.repositories.organization_repo import OrganizationRepository
from app.repositories.user_repo import UserRepository
from app.schemas.auth import (
    LoginRequest,
    RefreshTokenRequest,
    SignupRequest,
    TokenResponse,
    UserResponse,
)

logger = structlog.get_logger(__name__)


class AuthService:
    """Authentication and authorization service."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session
        self._users = UserRepository(session)
        self._orgs = OrganizationRepository(session)
        self._settings = get_settings()

    # ── Registration ──────────────────────────────────────
    async def signup(self, req: SignupRequest) -> tuple[UserResponse, TokenResponse]:
        """Register a new user + organization.

        Returns (user_response, token_response).
        """
        # Check duplicate email (global — across all orgs)
        existing = await self._users.get_by_email(req.email)
        if existing:
            raise DuplicateError(
                detail="An account with this email already exists.",
                resource="user",
            )

        # Create organization
        slug = self._generate_slug(req.organization_name)
        org = await self._orgs.create(
            name=req.organization_name,
            slug=slug,
            subscription_tier=SubscriptionTier.STARTER,
            subscription_status="active",
        )

        # Create user (owner of the org)
        user = await self._users.create(
            email=req.email,
            name=req.name,
            password_hash=hash_password(req.password),
            role=UserRole.OWNER,
            organization_id=org.id,
            preferred_language="en",
            is_email_verified=False,
            is_active=True,
        )

        logger.info("user_registered", user_id=str(user.id), org_id=str(org.id))

        user_resp = self._build_user_response(user, org.name)
        tokens = self._issue_tokens(user.id, org.id, user.role)
        return user_resp, tokens

    # ── Login ─────────────────────────────────────────────
    async def login(self, req: LoginRequest) -> tuple[UserResponse, TokenResponse]:
        user = await self._users.get_by_email(req.email)
        if user is None:
            raise AuthenticationError(detail="Invalid email or password.")

        # OAuth-only users have no password hash — they must use Google login
        if user.password_hash is None:
            raise AuthenticationError(
                detail="This account uses Google login. Please sign in with Google."
            )

        if not verify_password(req.password, user.password_hash):
            raise AuthenticationError(detail="Invalid email or password.")

        if not user.is_active:
            raise AuthenticationError(detail="Account is deactivated. Contact your administrator.")

        # Update last login
        user.last_login_at = datetime.now(timezone.utc)
        await self._session.flush()

        org = await self._orgs.get_by_id(user.organization_id)
        org_name = org.name if org else "Unknown"
        user_resp = self._build_user_response(user, org_name)
        tokens = self._issue_tokens(user.id, user.organization_id, user.role)

        logger.info("user_logged_in", user_id=str(user.id))
        return user_resp, tokens

    # ── Refresh ───────────────────────────────────────────
    async def refresh(self, req: RefreshTokenRequest) -> TokenResponse:
        payload = verify_refresh_token(req.refresh_token)
        if payload is None:
            raise InvalidTokenError(detail="Invalid or expired refresh token.")

        user_id = UUID(payload["sub"])
        user = await self._users.get_by_id(user_id)
        if user is None:
            raise UserNotFoundError()

        if not user.is_active:
            raise AuthenticationError(
                detail="Account is deactivated. Contact your administrator."
            )

        return self._issue_tokens(user.id, user.organization_id, user.role)

    # ── Profile ───────────────────────────────────────────
    async def get_profile(self, user_id: UUID) -> UserResponse:
        user = await self._users.get_by_id(user_id)
        if user is None:
            raise UserNotFoundError()

        org = await self._orgs.get_by_id(user.organization_id)
        org_name = org.name if org else "Unknown"
        return self._build_user_response(user, org_name)

    async def update_profile(self, user_id: UUID, **kwargs) -> UserResponse:
        user = await self._users.update(user_id, **kwargs)
        if user is None:
            raise UserNotFoundError()

        org = await self._orgs.get_by_id(user.organization_id)
        org_name = org.name if org else "Unknown"
        return self._build_user_response(user, org_name)

    # ── Helpers ───────────────────────────────────────────
    def _issue_tokens(self, user_id: UUID, org_id: UUID, role: str) -> TokenResponse:
        access = create_access_token(
            user_id=str(user_id),
            org_id=str(org_id),
            role=role,
        )
        refresh = create_refresh_token(user_id=str(user_id))
        return TokenResponse(
            access_token=access,
            refresh_token=refresh,
            token_type="bearer",
            expires_in=self._settings.jwt_access_token_expire_minutes * 60,
        )

    @staticmethod
    def _build_user_response(user, org_name: str) -> UserResponse:
        return UserResponse(
            id=user.id,
            email=user.email,
            name=user.name,
            role=user.role,
            preferred_language=user.preferred_language,
            avatar_url=user.avatar_url,
            is_email_verified=user.is_email_verified,
            organization_id=user.organization_id,
            organization_name=org_name,
            created_at=user.created_at,
        )

    def _generate_slug(self, name: str) -> str:
        base = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
        return f"{base}-{secrets.token_hex(3)}"
