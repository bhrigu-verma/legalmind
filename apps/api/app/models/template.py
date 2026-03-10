"""LegalMind India — Contract Template Model."""

import uuid

from sqlalchemy import Boolean, ForeignKey, String, Text
from sqlalchemy.dialects.postgresql import ARRAY, JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import BaseModel


class ContractTemplate(BaseModel):
    """Indian contract template.

    Can be a system-level template (org_id is None, is_public=True)
    or an organization-specific custom template.
    """

    __tablename__ = "contract_templates"

    name: Mapped[str] = mapped_column(String(255), nullable=False)
    category: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    jurisdiction: Mapped[str] = mapped_column(String(100), default="India")
    state: Mapped[str | None] = mapped_column(String(100), nullable=True)
    language: Mapped[str] = mapped_column(String(10), default="en")
    description: Mapped[str | None] = mapped_column(Text, nullable=True)

    # Template content
    template_text: Mapped[str] = mapped_column(Text, nullable=False)
    clauses_json: Mapped[dict] = mapped_column(JSONB, nullable=False, default=dict)

    # Applicable regulations
    applicable_regulations: Mapped[list[str] | None] = mapped_column(
        ARRAY(String), default=list
    )

    # Visibility
    is_public: Mapped[bool] = mapped_column(Boolean, default=False)
    org_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("organizations.id", ondelete="CASCADE"),
        nullable=True,
    )

    def __repr__(self) -> str:
        return f"<ContractTemplate(name='{self.name}', category='{self.category}')>"
