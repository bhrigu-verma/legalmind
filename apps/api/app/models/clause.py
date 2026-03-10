"""LegalMind India — Clause Model."""

import uuid

from sqlalchemy import Float, ForeignKey, Integer, String, Text
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import BaseModel


class Clause(BaseModel):
    """An extracted clause from a contract.

    Each clause has a type (30+ Indian-specific types), risk score,
    extracted entities, and links to compliance checks.
    """

    __tablename__ = "clauses"

    contract_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("contracts.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    version_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("contract_versions.id", ondelete="CASCADE"),
        nullable=False,
    )

    # Classification
    section_number: Mapped[str | None] = mapped_column(String(50), nullable=True)
    clause_type: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    text: Mapped[str] = mapped_column(Text, nullable=False)
    text_hindi: Mapped[str | None] = mapped_column(Text, nullable=True)

    # Risk assessment
    risk_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    risk_level: Mapped[str | None] = mapped_column(String(20), nullable=True)
    risk_explanation: Mapped[str | None] = mapped_column(Text, nullable=True)

    # Position in document
    position_start: Mapped[int | None] = mapped_column(Integer, nullable=True)
    position_end: Mapped[int | None] = mapped_column(Integer, nullable=True)

    # Extracted entities (JSON array)
    entities: Mapped[dict | None] = mapped_column(JSONB, default=list)

    # AI-generated suggestions
    suggestions: Mapped[dict | None] = mapped_column(JSONB, default=list)

    # Knowledge graph reference
    graph_node_id: Mapped[str | None] = mapped_column(String(255), nullable=True)

    # Relationships
    contract: Mapped["Contract"] = relationship("Contract", back_populates="clauses")  # type: ignore[name-defined]  # noqa: F821

    def __repr__(self) -> str:
        return f"<Clause(id={self.id}, type='{self.clause_type}', risk='{self.risk_level}')>"
