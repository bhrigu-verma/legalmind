"""LegalMind India — Billing Service.

Handles Razorpay integration for subscription payments (test mode).
"""

import structlog
from decimal import Decimal
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.core.constants import SubscriptionTier
from app.core.exceptions import ExternalServiceError, NotFoundError, ValidationError
from app.repositories.organization_repo import OrganizationRepository
from app.schemas.billing import (
    CheckoutResponse,
    CreateCheckoutRequest,
    PlanResponse,
    SubscriptionResponse,
)

logger = structlog.get_logger(__name__)

# Pricing in INR
PLANS: dict[str, dict] = {
    "starter": {
        "name": "Starter",
        "price_monthly": 0,
        "price_yearly": 0,
        "contracts_limit": 25,
        "features": [
            "25 contracts/month",
            "Basic clause extraction",
            "PDF/DOCX upload",
            "Email support",
        ],
    },
    "professional": {
        "name": "Professional",
        "price_monthly": 2999,
        "price_yearly": 29990,
        "contracts_limit": 200,
        "features": [
            "200 contracts/month",
            "AI risk analysis",
            "Compliance checks",
            "Stamp duty calculator",
            "Hindi support",
            "Priority support",
        ],
    },
    "business": {
        "name": "Business",
        "price_monthly": 9999,
        "price_yearly": 99990,
        "contracts_limit": 1000,
        "features": [
            "1000 contracts/month",
            "Full compliance suite",
            "Custom templates",
            "Knowledge graph",
            "API access",
            "Dedicated support",
        ],
    },
    "enterprise": {
        "name": "Enterprise",
        "price_monthly": 29999,
        "price_yearly": 299990,
        "contracts_limit": 999999,
        "features": [
            "Unlimited contracts",
            "On-premise option",
            "Custom AI training",
            "SLA guarantee",
            "Dedicated CSM",
            "SSO/SAML",
        ],
    },
}


class BillingService:
    """Subscription management with Razorpay."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session
        self._orgs = OrganizationRepository(session)
        self._settings = get_settings()

    # ── Plans ─────────────────────────────────────────────
    def list_plans(self) -> list[PlanResponse]:
        plans = []
        for tier, info in PLANS.items():
            plans.append(
                PlanResponse(
                    tier=tier,
                    name=info["name"],
                    price_inr=Decimal(str(info["price_monthly"])),
                    billing_period="monthly",
                    contracts_limit=info["contracts_limit"],
                    features=info["features"],
                )
            )
        return plans

    # ── Current Subscription ──────────────────────────────
    async def get_subscription(self, org_id: UUID) -> SubscriptionResponse:
        org = await self._orgs.get_by_id(org_id)
        if org is None:
            raise NotFoundError(detail="Organization not found.", resource="organization")

        plan = PLANS.get(org.subscription_tier, PLANS["starter"])
        from app.repositories.contract_repo import ContractRepository

        contract_repo = ContractRepository(self._session)
        used = await contract_repo.count_by_org(org_id)

        return SubscriptionResponse(
            org_id=org_id,
            tier=org.subscription_tier,
            status=org.subscription_status or "active",
            contracts_used=used,
            contracts_limit=plan["contracts_limit"],
            features=plan["features"],
        )

    # ── Checkout (Razorpay Test Mode) ─────────────────────
    async def create_checkout(
        self, req: CreateCheckoutRequest, *, org_id: UUID
    ) -> CheckoutResponse:
        """Create a Razorpay order for subscription upgrade."""
        plan = PLANS.get(req.plan_tier)
        if plan is None:
            raise ValidationError(detail=f"Invalid plan: {req.plan_tier}")

        price_key = f"price_{req.billing_period}"
        amount_inr = plan.get(price_key, 0)
        if amount_inr == 0:
            raise ValidationError(detail="Starter plan is free. No payment needed.")

        amount_paise = amount_inr * 100  # Razorpay uses paise

        try:
            import razorpay

            client = razorpay.Client(
                auth=(self._settings.razorpay_key_id, self._settings.razorpay_key_secret)
            )
            order = client.order.create(
                {
                    "amount": amount_paise,
                    "currency": "INR",
                    "receipt": f"org_{org_id}_{req.plan_tier}",
                    "notes": {
                        "org_id": str(org_id),
                        "plan_tier": req.plan_tier,
                        "billing_period": req.billing_period,
                    },
                }
            )
            return CheckoutResponse(
                order_id=order["id"],
                amount=amount_paise,
                currency="INR",
                key_id=self._settings.razorpay_key_id,
            )
        except Exception as exc:
            logger.error("razorpay_order_failed", error=str(exc))
            raise ExternalServiceError(
                detail="Payment service unavailable.",
                service="razorpay",
            )

    # ── Webhook Handler ───────────────────────────────────
    async def handle_webhook(self, event: str, payload: dict) -> None:
        """Process Razorpay webhook events."""
        if event == "payment.captured":
            await self._handle_payment_captured(payload)
        elif event == "subscription.cancelled":
            await self._handle_subscription_cancelled(payload)
        else:
            logger.info("unhandled_webhook_event", event=event)

    async def _handle_payment_captured(self, payload: dict) -> None:
        """Upgrade org subscription after successful payment."""
        try:
            order_notes = payload.get("payment", {}).get("entity", {}).get("notes", {})
            org_id_str = order_notes.get("org_id")
            plan_tier = order_notes.get("plan_tier")

            if org_id_str and plan_tier:
                org_id = UUID(org_id_str)
                await self._orgs.update(
                    org_id,
                    subscription_tier=plan_tier,
                    subscription_status="active",
                )
                logger.info(
                    "subscription_upgraded",
                    org_id=org_id_str,
                    new_tier=plan_tier,
                )
        except Exception as exc:
            logger.error("webhook_processing_failed", error=str(exc))

    async def _handle_subscription_cancelled(self, payload: dict) -> None:
        """Downgrade to starter on cancellation."""
        try:
            notes = payload.get("subscription", {}).get("entity", {}).get("notes", {})
            org_id_str = notes.get("org_id")
            if org_id_str:
                org_id = UUID(org_id_str)
                await self._orgs.update(
                    org_id,
                    subscription_tier=SubscriptionTier.STARTER,
                    subscription_status="cancelled",
                )
                logger.info("subscription_cancelled", org_id=org_id_str)
        except Exception as exc:
            logger.error("cancellation_processing_failed", error=str(exc))
