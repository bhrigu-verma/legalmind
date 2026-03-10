"""LegalMind India — Template Schemas."""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field


class TemplateResponse(BaseModel):
    """Contract template response."""

    id: UUID
    name: str
    category: str
    jurisdiction: str
    state: str | None
    language: str
    description: str | None
    applicable_regulations: list[str] | None
    is_public: bool
    org_id: UUID | None
    created_at: datetime

    model_config = {"from_attributes": True}


class TemplateDetailResponse(TemplateResponse):
    """Template with full content."""

    template_text: str
    clauses_json: dict


class CreateTemplateRequest(BaseModel):
    """Create a custom template."""

    name: str = Field(..., min_length=1, max_length=255)
    category: str = Field(..., min_length=1, max_length=100)
    jurisdiction: str = Field(default="India", max_length=100)
    state: str | None = None
    language: str = Field(default="en")
    description: str | None = None
    template_text: str = Field(..., min_length=10)
    applicable_regulations: list[str] = Field(default_factory=list)


class TemplateCompareRequest(BaseModel):
    """Compare a contract against a template."""

    contract_id: UUID
    template_id: UUID
