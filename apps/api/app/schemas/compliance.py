"""LegalMind India — Compliance Schemas."""

from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, Field


class ComplianceCheckResponse(BaseModel):
    """Single compliance check result."""

    id: UUID
    contract_id: UUID
    regulation: str
    regulation_section: str | None
    clause_id: UUID | None
    status: str
    severity: str | None
    finding: str
    recommendation: str | None
    auto_fix_available: bool
    auto_fix_text: str | None
    checked_at: datetime

    model_config = {"from_attributes": True}


class ComplianceReport(BaseModel):
    """Full compliance report for a contract."""

    contract_id: UUID
    contract_title: str
    total_checks: int
    compliant: int
    non_compliant: int
    partial: int
    needs_review: int
    overall_score: float  # 0-100
    checks: list[ComplianceCheckResponse]
    regulations_checked: list[str]


class BatchComplianceRequest(BaseModel):
    """Batch compliance check across multiple contracts."""

    contract_ids: list[UUID]
    regulations: list[str] | None = None  # None = check all


class StampDutyRequest(BaseModel):
    """Calculate stamp duty for a contract."""

    contract_type: str
    state: str
    contract_value: Decimal


class StampDutyResponse(BaseModel):
    """Stamp duty calculation result."""

    state: str
    contract_type: str
    contract_value: Decimal
    duty_percentage: Decimal | None
    flat_amount: Decimal | None
    calculated_duty: Decimal
    max_duty: Decimal | None
    source_reference: str | None


class DPDPAComplianceRequest(BaseModel):
    """DPDPA compliance check for a specific contract."""

    contract_id: UUID


class GSTComplianceRequest(BaseModel):
    """GST compliance check."""

    contract_id: UUID
