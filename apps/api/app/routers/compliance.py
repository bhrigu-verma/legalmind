"""LegalMind India — Compliance Router."""

from uuid import UUID

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db_session
from app.middleware.auth import AuthenticatedUser
from app.schemas.compliance import (
    BatchComplianceRequest,
    ComplianceReport,
    StampDutyRequest,
    StampDutyResponse,
)
from app.services.compliance_service import ComplianceService

router = APIRouter(prefix="/compliance", tags=["compliance"])


@router.post("/{contract_id}/check", response_model=ComplianceReport)
async def run_compliance_check(
    contract_id: UUID,
    current_user: AuthenticatedUser,
    session: AsyncSession = Depends(get_db_session),
    regulations: list[str] | None = Query(default=None)
):
    """Run compliance checks against Indian regulations."""
    svc = ComplianceService(session)
    return await svc.run_compliance_check(
        contract_id,
        org_id=current_user.org_id,
        regulations=regulations,
    )


@router.get("/{contract_id}/report", response_model=ComplianceReport)
async def get_compliance_report(
    contract_id: UUID,
    current_user: AuthenticatedUser,
    session: AsyncSession = Depends(get_db_session)
):
    """Get the latest compliance report for a contract (re-runs if needed)."""
    svc = ComplianceService(session)
    return await svc.run_compliance_check(
        contract_id,
        org_id=current_user.org_id,
    )


@router.post("/stamp-duty", response_model=StampDutyResponse)
async def calculate_stamp_duty(
    req: StampDutyRequest,
    current_user: AuthenticatedUser,
    session: AsyncSession = Depends(get_db_session)
):
    """Calculate stamp duty for a contract type and state."""
    svc = ComplianceService(session)
    return await svc.calculate_stamp_duty(
        contract_type=req.contract_type,
        state=req.state,
        contract_value=req.contract_value,
    )
