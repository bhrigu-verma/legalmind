"""LegalMind India — Billing Schemas."""

from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, Field


class SubscriptionResponse(BaseModel):
    """Current subscription details."""

    org_id: UUID
    tier: str
    status: str
    contracts_used: int
    contracts_limit: int
    features: list[str]


class PlanResponse(BaseModel):
    """Available subscription plan."""

    tier: str
    name: str
    price_inr: Decimal
    billing_period: str  # monthly / yearly
    contracts_limit: int
    features: list[str]


class CreateCheckoutRequest(BaseModel):
    """Create a Razorpay checkout session."""

    plan_tier: str = Field(..., pattern=r"^(professional|business|enterprise)$")
    billing_period: str = Field(default="monthly", pattern=r"^(monthly|yearly)$")


class CheckoutResponse(BaseModel):
    """Razorpay checkout session response."""

    order_id: str
    amount: int  # in paise
    currency: str = "INR"
    key_id: str  # public key for frontend


class WebhookEvent(BaseModel):
    """Razorpay webhook event."""

    event: str
    payload: dict
