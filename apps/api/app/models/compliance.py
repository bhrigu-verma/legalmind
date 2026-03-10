"""LegalMind India — Compliance Check Model."""

import uuid
from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import BaseModel


class ComplianceCheck(BaseModel):
    """A compliance check result against an Indian regulation.

    Each check maps a contract/clause to a specific regulation section
    and records compliance status, findings, and recommendations.
    """

    __tablename__ = "compliance_checks"

    contract_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("contracts.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # What regulation
    regulation: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    regulation_section: Mapped[str | None] = mapped_column(String(100), nullable=True)

    # Which clause (optional — some checks are document-level)
    clause_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("clauses.id", ondelete="SET NULL"),
        nullable=True,
    )

    # Result
    status: Mapped[str] = mapped_column(String(50), nullable=False)
    severity: Mapped[str | None] = mapped_column(String(20), nullable=True)
    finding: Mapped[str] = mapped_column(Text, nullable=False)
    recommendation: Mapped[str | None] = mapped_column(Text, nullable=True)

    # Auto-fix
    auto_fix_available: Mapped[bool] = mapped_column(Boolean, default=False)
    auto_fix_text: Mapped[str | None] = mapped_column(Text, nullable=True)

    # When
    checked_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(__import__("datetime").timezone.utc),
        nullable=False,
    )

    # Relationships
    contract: Mapped["Contract"] = relationship("Contract", back_populates="compliance_checks")  # type: ignore[name-defined]  # noqa: F821

    def __repr__(self) -> str:
        return f"<ComplianceCheck(regulation='{self.regulation}', status='{self.status}')>"
