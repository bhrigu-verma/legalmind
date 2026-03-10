"""LegalMind India — Organization Model."""

import uuid

from sqlalchemy import String, Integer, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import BaseModel


class Organization(BaseModel):
    """Multi-tenant organization.

    Every user, contract, and resource belongs to an organization.
    RLS policies ensure data isolation at the database level.
    """

    __tablename__ = "organizations"

    name: Mapped[str] = mapped_column(String(255), nullable=False)
    slug: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)

    # Indian business identifiers
    gstin: Mapped[str | None] = mapped_column(String(15), nullable=True)
    pan: Mapped[str | None] = mapped_column(String(10), nullable=True)
    cin: Mapped[str | None] = mapped_column(String(21), nullable=True)

    # Subscription
    subscription_tier: Mapped[str] = mapped_column(String(50), default="starter", nullable=False)
    subscription_status: Mapped[str] = mapped_column(String(50), default="active", nullable=False)

    # DPDPA compliance
    dpdpa_consent_version: Mapped[int] = mapped_column(Integer, default=1)

    # Data residency
    data_residency: Mapped[str] = mapped_column(String(50), default="in-mumbai")

    # Settings
    default_jurisdiction: Mapped[str] = mapped_column(String(100), default="India")
    default_state: Mapped[str | None] = mapped_column(String(100), nullable=True)
    default_language: Mapped[str] = mapped_column(String(10), default="en")

    # Relationships
    users: Mapped[list["User"]] = relationship("User", back_populates="organization", lazy="noload")  # type: ignore[name-defined]  # noqa: F821
    contracts: Mapped[list["Contract"]] = relationship("Contract", back_populates="organization", lazy="noload")  # type: ignore[name-defined]  # noqa: F821

    def __repr__(self) -> str:
        return f"<Organization(id={self.id}, name='{self.name}', slug='{self.slug}')>"
