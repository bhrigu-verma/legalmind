"""LegalMind India — Templates Router."""

from uuid import UUID

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db_session
from app.middleware.auth import AuthenticatedUser
from app.schemas.common import MessageResponse, PaginatedResponse
from app.schemas.template import (
    CreateTemplateRequest,
    TemplateDetailResponse,
    TemplateResponse,
)
from app.services.template_service import TemplateService

router = APIRouter(prefix="/templates", tags=["templates"])


@router.get("/", response_model=PaginatedResponse[TemplateResponse])
async def list_templates(
    current_user: AuthenticatedUser,
    session: AsyncSession = Depends(get_db_session),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    category: str | None = Query(default=None),
    jurisdiction: str | None = Query(default=None),
):
    """List available contract templates."""
    svc = TemplateService(session)
    return await svc.list_templates(
        current_user.org_id,
        page=page,
        page_size=page_size,
        category=category,
        jurisdiction=jurisdiction,
    )


@router.get("/{template_id}", response_model=TemplateDetailResponse)
async def get_template(
    template_id: UUID,
    current_user: AuthenticatedUser,
    session: AsyncSession = Depends(get_db_session)
):
    """Get a specific template with full content."""
    svc = TemplateService(session)
    return await svc.get_template(template_id, org_id=current_user.org_id)


@router.post("/", response_model=TemplateResponse, status_code=201)
async def create_template(
    req: CreateTemplateRequest,
    current_user: AuthenticatedUser,
    session: AsyncSession = Depends(get_db_session)
):
    """Create a custom contract template."""
    svc = TemplateService(session)
    return await svc.create_template(req, org_id=current_user.org_id)


@router.delete("/{template_id}", response_model=MessageResponse)
async def delete_template(
    template_id: UUID,
    current_user: AuthenticatedUser,
    session: AsyncSession = Depends(get_db_session)
):
    """Delete a custom template (cannot delete public templates)."""
    svc = TemplateService(session)
    await svc.delete_template(template_id, org_id=current_user.org_id)
    return MessageResponse(message="Template deleted successfully.")
