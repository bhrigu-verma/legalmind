"""LegalMind India — Contract & ContractVersion Models."""

import uuid
from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import (
    Boolean,
    Date,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    Numeric,
    String,
    Text,
)
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import BaseModel


class Contract(BaseModel):
    """A legal contract uploaded by an organization.

    This is the central entity. Everything — clauses, compliance checks,
    analysis — links back to a contract.
    """

    __tablename__ = "contracts"

    organization_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("organizations.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    title: Mapped[str] = mapped_column(String(500), nullable=False)
    contract_type: Mapped[str] = mapped_column(String(100), nullable=False)
    jurisdiction: Mapped[str] = mapped_column(String(100), default="India")
    governing_law: Mapped[str] = mapped_column(String(255), default="Indian Contract Act, 1872")
    state: Mapped[str | None] = mapped_column(String(100), nullable=True)
    language: Mapped[str] = mapped_column(String(10), default="en")

    # Processing status
    status: Mapped[str] = mapped_column(String(50), default="uploaded", nullable=False, index=True)

    # Analysis results
    overall_risk_score: Mapped[float | None] = mapped_column(Float, nullable=True)

    # India-specific: stamp duty
    stamp_duty_applicable: Mapped[bool] = mapped_column(Boolean, default=True)
    stamp_duty_paid: Mapped[bool] = mapped_column(Boolean, default=False)
    stamp_duty_amount: Mapped[Decimal | None] = mapped_column(Numeric(15, 2), nullable=True)

    # Key dates
    effective_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    expiry_date: Mapped[date | None] = mapped_column(Date, nullable=True)

    # Financial
    total_value: Mapped[Decimal | None] = mapped_column(Numeric(15, 2), nullable=True)
    currency: Mapped[str] = mapped_column(String(3), default="INR")

    # Versioning
    uploaded_by: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id"),
        nullable=False,
    )
    current_version: Mapped[int] = mapped_column(Integer, default=1)

    # Knowledge graph reference
    graph_node_id: Mapped[str | None] = mapped_column(String(255), nullable=True)

    # Extracted metadata (JSON blob for flexible storage)
    extra_metadata: Mapped[dict | None] = mapped_column(JSONB, default=dict)

    # Relationships
    organization: Mapped["Organization"] = relationship("Organization", back_populates="contracts")  # type: ignore[name-defined]  # noqa: F821
    uploader: Mapped["User"] = relationship("User", foreign_keys=[uploaded_by])  # type: ignore[name-defined]  # noqa: F821
    versions: Mapped[list["ContractVersion"]] = relationship(
        "ContractVersion", back_populates="contract", order_by="ContractVersion.version_number"
    )
    clauses: Mapped[list["Clause"]] = relationship("Clause", back_populates="contract", lazy="noload")  # type: ignore[name-defined]  # noqa: F821
    compliance_checks: Mapped[list["ComplianceCheck"]] = relationship(  # type: ignore[name-defined]  # noqa: F821
        "ComplianceCheck", back_populates="contract", lazy="noload"
    )

    def __repr__(self) -> str:
        return f"<Contract(id={self.id}, title='{self.title}', status='{self.status}')>"


class ContractVersion(BaseModel):
    """A specific version of a contract document."""

    __tablename__ = "contract_versions"

    contract_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("contracts.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    version_number: Mapped[int] = mapped_column(Integer, nullable=False)

    # Storage
    file_path: Mapped[str] = mapped_column(String(1000), nullable=False)
    file_hash: Mapped[str] = mapped_column(String(64), nullable=False)
    file_size_bytes: Mapped[int] = mapped_column(Integer, nullable=False)
    mime_type: Mapped[str] = mapped_column(String(100), nullable=False)

    # Extracted content
    raw_text: Mapped[str | None] = mapped_column(Text, nullable=True)
    extra_metadata: Mapped[dict | None] = mapped_column(JSONB, default=dict)

    created_by: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id"),
        nullable=False,
    )

    # Relationships
    contract: Mapped["Contract"] = relationship("Contract", back_populates="versions")

    __table_args__ = (
        __import__("sqlalchemy").UniqueConstraint(
            "contract_id", "version_number", name="uq_contract_version"
        ),
    )

    def __repr__(self) -> str:
        return f"<ContractVersion(contract_id={self.contract_id}, v={self.version_number})>"
