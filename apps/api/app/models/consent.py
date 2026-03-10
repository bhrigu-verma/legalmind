"""LegalMind India — DPDPA Consent Record Model."""

import uuid
from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String
from sqlalchemy.dialects.postgresql import INET, UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base, TimestampMixin


class ConsentRecord(Base, TimestampMixin):
    """DPDPA 2023 consent record — eating our own dogfood.

    Tracks every consent given/withdrawn by users, as required
    by the Digital Personal Data Protection Act 2023.
    """

    __tablename__ = "consent_records"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # What the consent is for
    purpose: Mapped[str] = mapped_column(String(100), nullable=False)
    consent_given: Mapped[bool] = mapped_column(Boolean, nullable=False)

    # DPDPA requires consent in user's language
    consent_language: Mapped[str] = mapped_column(String(10), nullable=False, default="en")
    consent_version: Mapped[int] = mapped_column(Integer, nullable=False, default=1)

    # Audit trail
    ip_address: Mapped[str | None] = mapped_column(String(45), nullable=True)
    given_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(__import__("datetime").timezone.utc),
        nullable=False,
    )
    withdrawn_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    def __repr__(self) -> str:
        return f"<ConsentRecord(user_id={self.user_id}, purpose='{self.purpose}', given={self.consent_given})>"
