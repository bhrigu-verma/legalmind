"""LegalMind India — Analysis Schemas."""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field


class ClauseResponse(BaseModel):
    """Extracted clause response."""

    id: UUID
    section_number: str | None
    clause_type: str
    text: str
    text_hindi: str | None
    risk_score: float | None
    risk_level: str | None
    risk_explanation: str | None
    entities: list[dict] | None
    suggestions: list[dict] | None
    created_at: datetime

    model_config = {"from_attributes": True}


class RiskReport(BaseModel):
    """Contract risk analysis report."""

    contract_id: UUID
    overall_risk_score: float
    overall_risk_level: str
    total_clauses: int
    critical_risks: int
    high_risks: int
    medium_risks: int
    low_risks: int
    clauses: list[ClauseResponse]


class CompareRequest(BaseModel):
    """Compare two contracts."""

    contract_id_a: UUID
    contract_id_b: UUID


class CompareResult(BaseModel):
    """Comparison result between two contracts."""

    contract_a: str  # title
    contract_b: str  # title
    missing_in_a: list[str]  # clause types missing in A
    missing_in_b: list[str]  # clause types missing in B
    differences: list[dict]  # clause-level diffs


class RedlineRequest(BaseModel):
    """Request AI redline suggestions."""

    contract_id: UUID
    clause_ids: list[UUID] | None = None  # specific clauses, or all


class RedlineSuggestion(BaseModel):
    """A single redline suggestion."""

    clause_id: UUID
    original_text: str
    suggested_text: str
    reasoning: str
    indian_law_reference: str | None


class SummarizeRequest(BaseModel):
    """Request contract summarization."""

    contract_id: UUID
    language: str = Field(default="en", pattern=r"^(en|hi)$")


class SummaryResponse(BaseModel):
    """Contract summary."""

    contract_id: UUID
    language: str
    summary: str
    key_highlights: list[str]
    parties: list[dict]
    financial_summary: dict | None
    compliance_summary: dict | None


class QueryRequest(BaseModel):
    """Natural language query about contracts (GraphRAG)."""

    question: str = Field(..., min_length=5, max_length=2000)
    contract_ids: list[UUID] | None = None  # scope to specific contracts
    language: str = Field(default="en", pattern=r"^(en|hi)$")


class QueryResponse(BaseModel):
    """AI-generated answer with citations."""

    answer: str
    sources: list[dict]  # clause/regulation references
    confidence: float
    language: str
