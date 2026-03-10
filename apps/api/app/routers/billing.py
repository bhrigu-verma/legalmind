"""LegalMind India — Billing Router."""

import json

from fastapi import APIRouter, Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.core.database import get_db_session
from app.middleware.auth import AuthenticatedUser
from app.schemas.billing import (
    CheckoutResponse,
    CreateCheckoutRequest,
    PlanResponse,
    SubscriptionResponse,
)
from app.schemas.common import MessageResponse
from app.services.billing_service import BillingService

router = APIRouter(prefix="/billing", tags=["billing"])


@router.get("/plans", response_model=list[PlanResponse])
async def list_plans(
    session: AsyncSession = Depends(get_db_session)
):
    """List available subscription plans."""
    svc = BillingService(session)
    return svc.list_plans()


@router.get("/subscription", response_model=SubscriptionResponse)
async def get_subscription(
    current_user: AuthenticatedUser,
    session: AsyncSession = Depends(get_db_session)
):
    """Get current organization subscription."""
    svc = BillingService(session)
    return await svc.get_subscription(current_user.org_id)


@router.post("/checkout", response_model=CheckoutResponse)
async def create_checkout(
    req: CreateCheckoutRequest,
    current_user: AuthenticatedUser,
    session: AsyncSession = Depends(get_db_session)
):
    """Create a Razorpay checkout session for plan upgrade."""
    svc = BillingService(session)
    return await svc.create_checkout(req, org_id=current_user.org_id)


@router.post("/webhook", response_model=MessageResponse)
async def razorpay_webhook(
    request: Request,
    session: AsyncSession = Depends(get_db_session)
):
    """Handle Razorpay webhook events (payment.captured, etc.)."""
    import hmac
    import hashlib

    settings = get_settings()

    # Verify Razorpay webhook signature to prevent forged payloads
    raw_body = await request.body()
    signature = request.headers.get("X-Razorpay-Signature", "")
    webhook_secret = settings.razorpay_webhook_secret

    if webhook_secret and signature:
        expected = hmac.new(
            webhook_secret.encode("utf-8"),
            raw_body,
            hashlib.sha256,
        ).hexdigest()
        if not hmac.compare_digest(expected, signature):
            from app.core.exceptions import AuthorizationError
            raise AuthorizationError(detail="Invalid webhook signature.")
    elif not settings.is_development:
        # In production, reject unsigned webhooks
        from app.core.exceptions import AuthorizationError
        raise AuthorizationError(detail="Missing webhook signature.")

    body = json.loads(raw_body)
    event = body.get("event", "")
    payload = body.get("payload", {})

    svc = BillingService(session)
    await svc.handle_webhook(event, payload)
    return MessageResponse(message="Webhook processed.")
