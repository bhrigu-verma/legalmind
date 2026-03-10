"""LegalMind India — Auth Router."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db_session
from app.middleware.auth import AuthenticatedUser
from app.schemas.auth import (
    LoginRequest,
    RefreshTokenRequest,
    SignupRequest,
    TokenResponse,
    UserResponse,
    UserUpdateRequest,
)
from app.services.auth_service import AuthService

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/signup", response_model=dict, status_code=201)
async def signup(
    req: SignupRequest,
    session: AsyncSession = Depends(get_db_session)
):
    """Register a new user and organization."""
    svc = AuthService(session)
    user, tokens = await svc.signup(req)
    return {"user": user.model_dump(), "tokens": tokens.model_dump()}


@router.post("/login", response_model=dict)
async def login(
    req: LoginRequest,
    session: AsyncSession = Depends(get_db_session)
):
    """Login with email and password."""
    svc = AuthService(session)
    user, tokens = await svc.login(req)
    return {"user": user.model_dump(), "tokens": tokens.model_dump()}


@router.post("/refresh", response_model=TokenResponse)
async def refresh(
    req: RefreshTokenRequest,
    session: AsyncSession = Depends(get_db_session)
):
    """Refresh an access token."""
    svc = AuthService(session)
    return await svc.refresh(req)


@router.get("/me", response_model=UserResponse)
async def get_profile(
    current_user: AuthenticatedUser,
    session: AsyncSession = Depends(get_db_session)
):
    """Get current user profile."""
    svc = AuthService(session)
    return await svc.get_profile(current_user.id)


@router.patch("/me", response_model=UserResponse)
async def update_profile(
    req: UserUpdateRequest,
    current_user: AuthenticatedUser,
    session: AsyncSession = Depends(get_db_session)
):
    """Update current user profile."""
    svc = AuthService(session)
    update_data = req.model_dump(exclude_unset=True)
    return await svc.update_profile(current_user.id, **update_data)
