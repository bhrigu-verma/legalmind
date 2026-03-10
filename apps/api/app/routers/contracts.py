"""LegalMind India — Contracts Router."""

from uuid import UUID

from fastapi import APIRouter, Depends, File, Form, Query, UploadFile
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db_session
from app.middleware.auth import AuthenticatedUser
from app.schemas.common import MessageResponse, PaginatedResponse
from app.schemas.contract import (
    ContractListResponse,
    ContractResponse,
    ContractUpdateRequest,
    ContractUploadRequest,
    ContractVersionResponse,
)
from app.services.contract_service import ContractService

router = APIRouter(prefix="/contracts", tags=["contracts"])


@router.post("/", response_model=ContractResponse, status_code=201)
async def upload_contract(
    current_user: AuthenticatedUser,
    session: AsyncSession = Depends(get_db_session),
    file: UploadFile = File(...),
    title: str = Form(...),
    contract_type: str = Form(...),
    jurisdiction: str = Form(default="India"),
    state: str | None = Form(default=None),
    language: str = Form(default="en")
):
    """Upload a new contract for analysis."""
    metadata = ContractUploadRequest(
        title=title,
        contract_type=contract_type,
        jurisdiction=jurisdiction,
        state=state,
        language=language,
    )
    svc = ContractService(session)
    return await svc.upload(file, metadata, org_id=current_user.org_id, user_id=current_user.id)


@router.get("/", response_model=PaginatedResponse[ContractListResponse])
async def list_contracts(
    current_user: AuthenticatedUser,
    session: AsyncSession = Depends(get_db_session),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    status: str | None = Query(default=None),
    contract_type: str | None = Query(default=None),
    search: str | None = Query(default=None),
):
    """List contracts for the current organization."""
    svc = ContractService(session)
    return await svc.list(
        current_user.org_id,
        page=page,
        page_size=page_size,
        status=status,
        contract_type=contract_type,
        search=search,
    )


@router.get("/{contract_id}", response_model=ContractResponse)
async def get_contract(
    contract_id: UUID,
    current_user: AuthenticatedUser,
    session: AsyncSession = Depends(get_db_session)
):
    """Get a specific contract."""
    svc = ContractService(session)
    return await svc.get(contract_id, org_id=current_user.org_id)


@router.patch("/{contract_id}", response_model=ContractResponse)
async def update_contract(
    contract_id: UUID,
    req: ContractUpdateRequest,
    current_user: AuthenticatedUser,
    session: AsyncSession = Depends(get_db_session)
):
    """Update contract metadata."""
    svc = ContractService(session)
    return await svc.update(contract_id, req, org_id=current_user.org_id)


@router.delete("/{contract_id}", response_model=MessageResponse)
async def delete_contract(
    contract_id: UUID,
    current_user: AuthenticatedUser,
    session: AsyncSession = Depends(get_db_session)
):
    """Soft-delete a contract."""
    svc = ContractService(session)
    await svc.delete(contract_id, org_id=current_user.org_id)
    return MessageResponse(message="Contract deleted successfully.")


@router.get("/{contract_id}/versions", response_model=list[ContractVersionResponse])
async def list_versions(
    contract_id: UUID,
    current_user: AuthenticatedUser,
    session: AsyncSession = Depends(get_db_session)
):
    """List all versions of a contract."""
    svc = ContractService(session)
    return await svc.list_versions(contract_id, org_id=current_user.org_id)
