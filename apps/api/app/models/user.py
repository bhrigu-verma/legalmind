"""LegalMind India — User Model."""

import uuid
from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, String
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import BaseModel


class User(BaseModel):
    """Application user, always belongs to an organization."""

    __tablename__ = "users"

    organization_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("organizations.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    email: Mapped[str] = mapped_column(String(255), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    password_hash: Mapped[str | None] = mapped_column(String(255), nullable=True)

    role: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        default="viewer",
    )

    # Status
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    # Profile
    preferred_language: Mapped[str] = mapped_column(String(10), default="en")
    avatar_url: Mapped[str | None] = mapped_column(String(500), nullable=True)

    # Verification
    is_email_verified: Mapped[bool] = mapped_column(Boolean, default=False)
    aadhaar_verified: Mapped[bool] = mapped_column(Boolean, default=False)

    # OAuth
    google_oauth_id: Mapped[str | None] = mapped_column(String(255), nullable=True)
    microsoft_id: Mapped[str | None] = mapped_column(String(255), nullable=True)

    # Activity
    last_login_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    # Relationships
    organization: Mapped["Organization"] = relationship("Organization", back_populates="users")  # type: ignore[name-defined]  # noqa: F821

    __table_args__ = (
        # Unique email per organization
        __import__("sqlalchemy").UniqueConstraint("organization_id", "email", name="uq_user_org_email"),
    )

    def __repr__(self) -> str:
        return f"<User(id={self.id}, email='{self.email}', role='{self.role}')>"
