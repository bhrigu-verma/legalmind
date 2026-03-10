"""LegalMind India — Compliance Celery Tasks."""

import structlog

from app.core.celery_app import celery_app

logger = structlog.get_logger(__name__)


@celery_app.task(
    name="tasks.run_compliance_check",
    bind=True,
    max_retries=2,
    default_retry_delay=30,
    queue="compliance_queue",
)
def run_compliance_check(
    self, contract_id: str, org_id: str, regulations: list[str] | None = None
) -> dict:
    """Run asynchronous compliance check against Indian regulations."""
    import asyncio

    async def _run():
        from uuid import UUID

        from app.core.database import get_session_context
        from app.services.compliance_service import ComplianceService

        async with get_session_context() as session:
            try:
                svc = ComplianceService(session)
                report = await svc.run_compliance_check(
                    UUID(contract_id),
                    org_id=UUID(org_id),
                    regulations=regulations,
                )
                logger.info(
                    "compliance_check_completed",
                    contract_id=contract_id,
                    total_checks=report.total_checks,
                    score=report.overall_score,
                )
                return {
                    "status": "success",
                    "total_checks": report.total_checks,
                    "score": report.overall_score,
                }
            except Exception as exc:
                logger.error("compliance_check_failed", error=str(exc))
                raise self.retry(exc=exc)

    return asyncio.get_event_loop().run_until_complete(_run())


@celery_app.task(
    name="tasks.send_compliance_alert",
    queue="notification_queue",
)
def send_compliance_alert(
    contract_id: str,
    org_id: str,
    findings: list[dict],
) -> dict:
    """Send email alert for critical compliance findings."""
    logger.info(
        "compliance_alert_sending",
        contract_id=contract_id,
        findings_count=len(findings),
    )

    # Future: integrate with Resend API (free tier: 100 emails/day)
    critical = [f for f in findings if f.get("severity") == "critical"]
    if not critical:
        return {"status": "skip", "message": "No critical findings."}

    # Placeholder for email sending
    logger.info(
        "compliance_alert_sent",
        contract_id=contract_id,
        critical_findings=len(critical),
    )
    return {"status": "success", "alerts_sent": len(critical)}
