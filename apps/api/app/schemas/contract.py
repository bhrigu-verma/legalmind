"""LegalMind India — Contract Schemas."""

from datetime import date, datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, Field


class ContractUploadRequest(BaseModel):
    """Metadata for contract upload (sent alongside the file)."""

    title: str = Field(..., min_length=1, max_length=500)
    contract_type: str = Field(..., min_length=1, max_length=100)
    jurisdiction: str = Field(default="India", max_length=100)
    state: str | None = Field(None, max_length=100)
    language: str = Field(default="en", pattern=r"^(en|hi|mr|ta|te|bn|gu|kn)$")
    effective_date: date | None = None
    expiry_date: date | None = None
    total_value: Decimal | None = None
    currency: str = Field(default="INR", max_length=3)
    tags: list[str] = Field(default_factory=list, max_length=20)


class ContractResponse(BaseModel):
    """Contract response with summary info."""

    id: UUID
    title: str
    contract_type: str
    jurisdiction: str
    governing_law: str
    state: str | None
    language: str
    status: str
    overall_risk_score: float | None
    stamp_duty_applicable: bool
    stamp_duty_amount: Decimal | None
    effective_date: date | None
    expiry_date: date | None
    total_value: Decimal | None
    currency: str
    current_version: int
    uploaded_by: UUID
    extra_metadata: dict | None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class ContractListResponse(BaseModel):
    """Slim contract response for list views."""

    id: UUID
    title: str
    contract_type: str
    status: str
    overall_risk_score: float | None
    effective_date: date | None
    expiry_date: date | None
    total_value: Decimal | None
    currency: str
    created_at: datetime

    model_config = {"from_attributes": True}


class ContractUpdateRequest(BaseModel):
    """Update contract metadata."""

    title: str | None = Field(None, min_length=1, max_length=500)
    contract_type: str | None = None
    jurisdiction: str | None = None
    state: str | None = None
    effective_date: date | None = None
    expiry_date: date | None = None
    total_value: Decimal | None = None


class ContractVersionResponse(BaseModel):
    """Contract version response."""

    id: UUID
    version_number: int
    file_hash: str
    file_size_bytes: int
    mime_type: str
    created_by: UUID
    created_at: datetime

    model_config = {"from_attributes": True}
