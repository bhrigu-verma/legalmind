"""LegalMind India — Compliance Service.

Checks contracts against Indian regulations: DPDPA 2023, GST, Companies Act,
Indian Contract Act 1872, stamp duty, and more.
"""

import json
import structlog
from decimal import Decimal
from typing import Any, Sequence
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.core.constants import ComplianceStatus, IndianRegulation
from app.core.exceptions import ContractNotFoundError, ExternalServiceError, NotFoundError
from app.repositories.clause_repo import ClauseRepository
from app.repositories.compliance_repo import ComplianceRepository
from app.repositories.contract_repo import ContractRepository
from app.schemas.compliance import (
    ComplianceCheckResponse,
    ComplianceReport,
    StampDutyResponse,
)

logger = structlog.get_logger(__name__)


def _get_groq_client():
    try:
        from groq import Groq

        settings = get_settings()
        return Groq(api_key=settings.groq_api_key)
    except Exception as exc:
        logger.error("groq_client_init_failed", error=str(exc))
        raise ExternalServiceError(detail="AI service unavailable.", service="groq")


class ComplianceService:
    """Indian regulatory compliance engine."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session
        self._contracts = ContractRepository(session)
        self._clauses = ClauseRepository(session)
        self._compliance = ComplianceRepository(session)
        self._settings = get_settings()

    # ── Full Compliance Check ─────────────────────────────
    async def run_compliance_check(
        self,
        contract_id: UUID,
        *,
        org_id: UUID,
        regulations: list[str] | None = None,
    ) -> ComplianceReport:
        """Run compliance checks against specified (or all) Indian regulations."""
        contract = await self._contracts.get_by_org(contract_id, org_id)
        if contract is None:
            raise ContractNotFoundError()

        clauses = await self._clauses.list_by_contract(contract_id)
        if not clauses:
            return ComplianceReport(
                contract_id=contract_id,
                contract_title=contract.title,
                total_checks=0,
                compliant=0,
                non_compliant=0,
                partial=0,
                needs_review=0,
                overall_score=100.0,
                checks=[],
                regulations_checked=[],
            )

        # Delete old checks for re-run
        await self._compliance.delete_by_contract(contract_id)

        clause_texts = "\n".join(
            f"[{c.clause_type}] {c.text}" for c in clauses if c.text
        )

        # Determine which regulations to check
        regs_to_check = regulations or [
            IndianRegulation.INDIAN_CONTRACT_ACT_1872,
            IndianRegulation.DPDPA_2023,
            IndianRegulation.COMPANIES_ACT_2013,
            IndianRegulation.GST_ACT,
            IndianRegulation.STAMP_ACT,
        ]

        all_checks: list[Any] = []
        for reg in regs_to_check:
            findings = await self._check_regulation(
                contract_id, clause_texts, reg, clauses
            )
            all_checks.extend(findings)

        # Persist compliance checks
        for check_data in all_checks:
            await self._compliance.create(**check_data)

        # Build report
        stored = await self._compliance.list_by_contract(contract_id)
        check_responses = [ComplianceCheckResponse.model_validate(c) for c in stored]

        compliant = sum(1 for c in stored if c.status == ComplianceStatus.COMPLIANT)
        non_compliant = sum(1 for c in stored if c.status == ComplianceStatus.NON_COMPLIANT)
        partial = sum(1 for c in stored if c.status == ComplianceStatus.PARTIAL)
        needs_review = sum(1 for c in stored if c.status == ComplianceStatus.NEEDS_REVIEW)
        total = len(stored)

        score = (compliant / total * 100) if total > 0 else 100.0

        # Update contract status
        contract.status = "compliance_checked"
        await self._session.flush()

        logger.info(
            "compliance_check_completed",
            contract_id=str(contract_id),
            total_checks=total,
            score=score,
        )

        return ComplianceReport(
            contract_id=contract_id,
            contract_title=contract.title,
            total_checks=total,
            compliant=compliant,
            non_compliant=non_compliant,
            partial=partial,
            needs_review=needs_review,
            overall_score=round(score, 2),
            checks=check_responses,
            regulations_checked=[str(r) for r in regs_to_check],
        )

    # ── Individual Regulation Checks ──────────────────────
    async def _check_regulation(
        self,
        contract_id: UUID,
        clause_texts: str,
        regulation: str,
        clauses: Sequence,
    ) -> list[dict]:
        """Use LLM to check compliance with a specific regulation."""
        prompt = self._build_compliance_prompt(clause_texts, regulation)

        try:
            client = _get_groq_client()
            response = client.chat.completions.create(
                model=self._settings.groq_model or "llama-3.1-8b-instant",
                messages=[
                    {
                        "role": "system",
                        "content": (
                            "You are LegalMind Compliance Engine. You check Indian legal "
                            "contracts for regulatory compliance. Always return valid JSON."
                        ),
                    },
                    {"role": "user", "content": prompt},
                ],
                temperature=0.05,
                max_tokens=4096,
            )
            result = response.choices[0].message.content or "[]"
        except Exception as exc:
            logger.error("compliance_llm_failed", regulation=regulation, error=str(exc))
            return [
                {
                    "contract_id": contract_id,
                    "regulation": regulation,
                    "status": ComplianceStatus.NEEDS_REVIEW,
                    "finding": f"Automated check failed: {exc}",
                    "recommendation": "Manual review required.",
                }
            ]

        try:
            findings = json.loads(result)
            if not isinstance(findings, list):
                findings = [findings]
        except json.JSONDecodeError:
            findings = [
                {
                    "status": "needs_review",
                    "finding": result,
                    "recommendation": "Parse error — manual review needed.",
                }
            ]

        checks = []
        for f in findings:
            checks.append(
                {
                    "contract_id": contract_id,
                    "regulation": regulation,
                    "regulation_section": f.get("section"),
                    "status": f.get("status", ComplianceStatus.NEEDS_REVIEW),
                    "severity": f.get("severity", "medium"),
                    "finding": f.get("finding", ""),
                    "recommendation": f.get("recommendation"),
                    "auto_fix_available": f.get("auto_fix_available", False),
                    "auto_fix_text": f.get("auto_fix_text"),
                }
            )
        return checks

    # ── Stamp Duty Calculator ─────────────────────────────
    async def calculate_stamp_duty(
        self,
        contract_type: str,
        state: str,
        contract_value: Decimal,
    ) -> StampDutyResponse:
        """Calculate stamp duty based on state rules stored in DB."""
        from sqlalchemy import select

        from app.models.stamp_duty import StampDutyRule

        stmt = (
            select(StampDutyRule)
            .where(StampDutyRule.state == state)
            .where(StampDutyRule.contract_type == contract_type)
            .order_by(StampDutyRule.effective_from.desc())
            .limit(1)
        )
        result = await self._session.execute(stmt)
        rule = result.scalar_one_or_none()

        if rule is None:
            # Fallback: estimate using LLM
            return StampDutyResponse(
                state=state,
                contract_type=contract_type,
                contract_value=contract_value,
                duty_percentage=None,
                flat_amount=None,
                calculated_duty=Decimal("0"),
                max_duty=None,
                source_reference="No rule found. Manual verification required.",
            )

        if rule.duty_percentage:
            calculated = contract_value * rule.duty_percentage / Decimal("100")
        elif rule.flat_amount:
            calculated = rule.flat_amount
        else:
            calculated = Decimal("0")

        if rule.max_duty and calculated > rule.max_duty:
            calculated = rule.max_duty

        return StampDutyResponse(
            state=state,
            contract_type=contract_type,
            contract_value=contract_value,
            duty_percentage=rule.duty_percentage,
            flat_amount=rule.flat_amount,
            calculated_duty=calculated,
            max_duty=rule.max_duty,
            source_reference=rule.source_reference,
        )

    # ── Prompt Builder ────────────────────────────────────
    @staticmethod
    def _build_compliance_prompt(clause_texts: str, regulation: str) -> str:
        reg_details = {
            IndianRegulation.INDIAN_CONTRACT_ACT_1872: (
                "Indian Contract Act, 1872: Check for valid offer/acceptance, "
                "consideration, capacity, free consent (no coercion/fraud/misrepresentation/mistake), "
                "lawful object, not expressly declared void."
            ),
            IndianRegulation.DPDPA_2023: (
                "Digital Personal Data Protection Act, 2023: Check for valid consent clauses, "
                "data principal rights, data processing purpose limitation, data fiduciary obligations, "
                "cross-border data transfer restrictions, children's data protection."
            ),
            IndianRegulation.COMPANIES_ACT_2013: (
                "Companies Act, 2013: Check related party transaction compliance (Section 188), "
                "board resolution requirements, signing authority, CSR obligations."
            ),
            IndianRegulation.GST_ACT: (
                "GST Act: Check for proper GST clause, reverse charge mechanism, "
                "place of supply rules, input tax credit provisions, tax invoice requirements."
            ),
            IndianRegulation.STAMP_ACT: (
                "Indian Stamp Act & State Stamp Acts: Check if contract requires stamping, "
                "adequate stamp duty provision, execution formalities."
            ),
        }

        detail = reg_details.get(regulation, f"Check compliance with {regulation}.")

        return f"""Check this Indian contract for compliance with: {regulation}

{detail}

For each finding, return a JSON array of objects with:
- "section": specific section/clause of the regulation
- "status": "compliant", "non_compliant", "partial", or "needs_review"
- "severity": "low", "medium", "high", or "critical"
- "finding": description of the issue
- "recommendation": how to fix it
- "auto_fix_available": boolean
- "auto_fix_text": suggested text fix if available

Respond ONLY with valid JSON array.

CONTRACT CLAUSES:
{clause_texts[:8000]}"""
