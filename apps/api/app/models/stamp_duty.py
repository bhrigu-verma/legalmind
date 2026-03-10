"""LegalMind India — Stamp Duty Rules Model."""

import uuid
from datetime import date
from decimal import Decimal

from sqlalchemy import Date, Numeric, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base, TimestampMixin


class StampDutyRule(Base, TimestampMixin):
    """Indian state-wise stamp duty rules.

    Each state has different stamp duty rates depending on contract type.
    Rules can have effective date ranges for handling rate changes.
    """

    __tablename__ = "stamp_duty_rules"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    state: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    contract_type: Mapped[str] = mapped_column(String(100), nullable=False)

    # Duty calculation
    duty_percentage: Mapped[Decimal | None] = mapped_column(Numeric(5, 4), nullable=True)
    flat_amount: Mapped[Decimal | None] = mapped_column(Numeric(15, 2), nullable=True)
    max_duty: Mapped[Decimal | None] = mapped_column(Numeric(15, 2), nullable=True)

    # Validity
    effective_from: Mapped[date] = mapped_column(Date, nullable=False)
    effective_to: Mapped[date | None] = mapped_column(Date, nullable=True)

    # Reference
    source_reference: Mapped[str | None] = mapped_column(Text, nullable=True)

    __table_args__ = (
        __import__("sqlalchemy").UniqueConstraint(
            "state", "contract_type", "effective_from",
            name="uq_stamp_duty_state_type_date",
        ),
    )

    def __repr__(self) -> str:
        return f"<StampDutyRule(state='{self.state}', type='{self.contract_type}', rate={self.duty_percentage})>"
