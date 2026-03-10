"""LegalMind India — Security Utilities.

Password hashing (Argon2), JWT token creation/verification,
and data encryption helpers.
"""

from datetime import datetime, timedelta, timezone
from typing import Any
from uuid import UUID

import jwt
from passlib.context import CryptContext

from app.config import get_settings
from app.core.exceptions import InvalidTokenError

# Password hashing context using Argon2
pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")


def hash_password(password: str) -> str:
    """Hash a plaintext password using Argon2."""
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a plaintext password against its Argon2 hash."""
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(
    user_id: str | UUID,
    org_id: str | UUID,
    role: str,
    expires_delta: timedelta | None = None,
) -> str:
    """Create a JWT access token with user claims."""
    settings = get_settings()
    now = datetime.now(timezone.utc)
    expire = now + (expires_delta or timedelta(minutes=settings.jwt_access_token_expire_minutes))

    payload: dict[str, Any] = {
        "sub": str(user_id),
        "org_id": str(org_id),
        "role": role,
        "type": "access",
        "iat": now,
        "exp": expire,
    }

    return jwt.encode(payload, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)


def create_refresh_token(user_id: str | UUID, org_id: str | UUID | None = None) -> str:
    """Create a JWT refresh token."""
    settings = get_settings()
    now = datetime.now(timezone.utc)
    expire = now + timedelta(days=settings.jwt_refresh_token_expire_days)

    payload: dict[str, Any] = {
        "sub": str(user_id),
        "type": "refresh",
        "iat": now,
        "exp": expire,
    }
    if org_id is not None:
        payload["org_id"] = str(org_id)

    return jwt.encode(payload, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)


def decode_token(token: str) -> dict[str, Any]:
    """Decode and validate a JWT token.

    Args:
        token: The JWT token string.

    Returns:
        Decoded token payload.

    Raises:
        InvalidTokenError: If the token is invalid, expired, or malformed.
    """
    settings = get_settings()
    try:
        payload = jwt.decode(
            token,
            settings.jwt_secret_key,
            algorithms=[settings.jwt_algorithm],
        )
        return payload  # type: ignore[no-any-return]
    except jwt.ExpiredSignatureError:
        raise InvalidTokenError(detail="Token has expired.")
    except jwt.InvalidTokenError:
        raise InvalidTokenError(detail="Token is invalid.")


def verify_access_token(token: str) -> dict[str, Any]:
    """Decode and verify an access token specifically."""
    payload = decode_token(token)
    if payload.get("type") != "access":
        raise InvalidTokenError(detail="Invalid token type.")
    return payload


def verify_refresh_token(token: str) -> dict[str, Any]:
    """Decode and verify a refresh token specifically."""
    payload = decode_token(token)
    if payload.get("type") != "refresh":
        raise InvalidTokenError(detail="Invalid token type.")
    return payload
