"""LegalMind India — Analysis Service.

Orchestrates clause extraction, risk scoring, and AI-powered analysis
using Groq API (free tier) as the LLM backend.
"""

import json
import structlog
from typing import Any
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.core.constants import ClauseType, RiskLevel
from app.core.exceptions import ContractNotFoundError, ExternalServiceError
from app.repositories.clause_repo import ClauseRepository
from app.repositories.contract_repo import ContractRepository, ContractVersionRepository
from app.schemas.analysis import (
    ClauseResponse,
    QueryRequest,
    QueryResponse,
    RedlineSuggestion,
    RiskReport,
    SummaryResponse,
)

logger = structlog.get_logger(__name__)


def _get_groq_client():
    """Lazy-init Groq client."""
    try:
        from groq import Groq

        settings = get_settings()
        return Groq(api_key=settings.groq_api_key)
    except Exception as exc:
        logger.error("groq_client_init_failed", error=str(exc))
        raise ExternalServiceError(
            detail="AI service unavailable. Please try again later.",
            service="groq",
        )


class AnalysisService:
    """Contract analysis orchestrator."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session
        self._contracts = ContractRepository(session)
        self._versions = ContractVersionRepository(session)
        self._clauses = ClauseRepository(session)
        self._settings = get_settings()

    # ── Clause Extraction ─────────────────────────────────
    async def extract_clauses(
        self, contract_id: UUID, *, org_id: UUID, raw_text: str
    ) -> list[ClauseResponse]:
        """Extract and classify clauses from raw contract text using Groq."""
        contract = await self._contracts.get_by_org(contract_id, org_id)
        if contract is None:
            raise ContractNotFoundError()

        # Delete old clauses (re-analysis)
        await self._clauses.delete_by_contract(contract_id)

        # Call Groq for clause extraction
        clause_data = await self._call_clause_extraction(raw_text)

        # Persist clauses
        version = await self._versions.get_latest(contract_id)
        clause_dicts = []
        for idx, c in enumerate(clause_data):
            clause_dicts.append(
                {
                    "contract_id": contract_id,
                    "version_id": version.id if version else None,
                    "section_number": c.get("section_number"),
                    "clause_type": c.get("clause_type", ClauseType.OTHER),
                    "text": c.get("text", ""),
                    "risk_score": c.get("risk_score"),
                    "risk_level": c.get("risk_level"),
                    "risk_explanation": c.get("risk_explanation"),
                    "entities": c.get("entities"),
                    "suggestions": c.get("suggestions"),
                    "position_start": c.get("position_start"),
                    "position_end": c.get("position_end"),
                }
            )

        clauses = await self._clauses.bulk_create(clause_dicts)

        # Update contract risk score
        if clauses:
            scores = [c.risk_score for c in clauses if c.risk_score is not None]
            if scores:
                contract.overall_risk_score = sum(scores) / len(scores)
                contract.status = "analyzed"
                await self._session.flush()

        logger.info(
            "clauses_extracted",
            contract_id=str(contract_id),
            count=len(clauses),
        )
        return [ClauseResponse.model_validate(c) for c in clauses]

    # ── Risk Report ───────────────────────────────────────
    async def get_risk_report(
        self, contract_id: UUID, *, org_id: UUID
    ) -> RiskReport:
        contract = await self._contracts.get_by_org(contract_id, org_id)
        if contract is None:
            raise ContractNotFoundError()

        clauses = await self._clauses.list_by_contract(contract_id)
        clause_responses = [ClauseResponse.model_validate(c) for c in clauses]

        critical = sum(1 for c in clauses if c.risk_level == RiskLevel.CRITICAL)
        high = sum(1 for c in clauses if c.risk_level == RiskLevel.HIGH)
        medium = sum(1 for c in clauses if c.risk_level == RiskLevel.MEDIUM)
        low = sum(1 for c in clauses if c.risk_level == RiskLevel.LOW)

        return RiskReport(
            contract_id=contract_id,
            overall_risk_score=contract.overall_risk_score or 0.0,
            overall_risk_level=self._score_to_level(contract.overall_risk_score or 0.0),
            total_clauses=len(clauses),
            critical_risks=critical,
            high_risks=high,
            medium_risks=medium,
            low_risks=low,
            clauses=clause_responses,
        )

    # ── Summarization ─────────────────────────────────────
    async def summarize(
        self, contract_id: UUID, *, org_id: UUID, language: str = "en"
    ) -> SummaryResponse:
        contract = await self._contracts.get_by_org(contract_id, org_id)
        if contract is None:
            raise ContractNotFoundError()

        clauses = await self._clauses.list_by_contract(contract_id)
        clause_texts = "\n".join(c.text for c in clauses if c.text)

        if not clause_texts:
            return SummaryResponse(
                contract_id=contract_id,
                language=language,
                summary="No clauses found. Please run analysis first.",
                key_highlights=[],
                parties=[],
                financial_summary=None,
                compliance_summary=None,
            )

        prompt = self._build_summary_prompt(clause_texts, language)
        result = await self._call_groq(prompt)

        try:
            parsed = json.loads(result)
        except json.JSONDecodeError:
            parsed = {
                "summary": result,
                "key_highlights": [],
                "parties": [],
            }

        return SummaryResponse(
            contract_id=contract_id,
            language=language,
            summary=parsed.get("summary", result),
            key_highlights=parsed.get("key_highlights", []),
            parties=parsed.get("parties", []),
            financial_summary=parsed.get("financial_summary"),
            compliance_summary=parsed.get("compliance_summary"),
        )

    # ── Redline Suggestions ───────────────────────────────
    async def generate_redlines(
        self,
        contract_id: UUID,
        *,
        org_id: UUID,
        clause_ids: list[UUID] | None = None,
    ) -> list[RedlineSuggestion]:
        contract = await self._contracts.get_by_org(contract_id, org_id)
        if contract is None:
            raise ContractNotFoundError()

        all_clauses = await self._clauses.list_by_contract(contract_id)
        if clause_ids:
            target_clauses = [c for c in all_clauses if c.id in clause_ids]
        else:
            # Only high-risk clauses
            target_clauses = [
                c for c in all_clauses
                if c.risk_score is not None and c.risk_score >= 0.6
            ]

        suggestions: list[RedlineSuggestion] = []
        for clause in target_clauses:
            prompt = self._build_redline_prompt(clause.text, clause.clause_type)
            result = await self._call_groq(prompt)
            try:
                parsed = json.loads(result)
                suggestions.append(
                    RedlineSuggestion(
                        clause_id=clause.id,
                        original_text=clause.text,
                        suggested_text=parsed.get("suggested_text", clause.text),
                        reasoning=parsed.get("reasoning", ""),
                        indian_law_reference=parsed.get("indian_law_reference"),
                    )
                )
            except json.JSONDecodeError:
                suggestions.append(
                    RedlineSuggestion(
                        clause_id=clause.id,
                        original_text=clause.text,
                        suggested_text=clause.text,
                        reasoning=result,
                        indian_law_reference=None,
                    )
                )

        return suggestions

    # ── Q&A ───────────────────────────────────────────────
    async def query(
        self, req: QueryRequest, *, org_id: UUID
    ) -> QueryResponse:
        """Answer a natural language question about contracts."""
        # Gather context from requested contracts
        context_parts: list[str] = []
        if req.contract_ids:
            for cid in req.contract_ids:
                clauses = await self._clauses.list_by_contract(cid)
                for c in clauses:
                    context_parts.append(f"[{c.clause_type}] {c.text}")

        context = "\n".join(context_parts) if context_parts else "No contract context available."

        prompt = self._build_qa_prompt(req.question, context, req.language)
        result = await self._call_groq(prompt)

        try:
            parsed = json.loads(result)
            return QueryResponse(
                answer=parsed.get("answer", result),
                sources=parsed.get("sources", []),
                confidence=parsed.get("confidence", 0.5),
                language=req.language,
            )
        except json.JSONDecodeError:
            return QueryResponse(
                answer=result,
                sources=[],
                confidence=0.5,
                language=req.language,
            )

    # ── LLM Calls ─────────────────────────────────────────
    async def _call_groq(self, prompt: str) -> str:
        """Call Groq API with the given prompt."""
        try:
            client = _get_groq_client()
            response = client.chat.completions.create(
                model=self._settings.groq_model or "llama-3.1-8b-instant",
                messages=[
                    {
                        "role": "system",
                        "content": (
                            "You are LegalMind AI, an expert Indian contract law assistant. "
                            "Always respond with valid JSON when asked for structured output. "
                            "Reference Indian laws: Indian Contract Act 1872, DPDPA 2023, "
                            "Companies Act 2013, GST laws, SEBI regulations, Labour Codes 2020, "
                            "FEMA, Arbitration Act 1996, State Stamp Acts."
                        ),
                    },
                    {"role": "user", "content": prompt},
                ],
                temperature=0.1,
                max_tokens=4096,
            )
            return response.choices[0].message.content or ""
        except Exception as exc:
            logger.error("groq_api_call_failed", error=str(exc))
            raise ExternalServiceError(
                detail="AI analysis failed. Please try again.",
                service="groq",
            )

    async def _call_clause_extraction(self, raw_text: str) -> list[dict]:
        """Extract clauses from raw text via LLM."""
        # Truncate if too long for context window
        truncated = raw_text[:12000] if len(raw_text) > 12000 else raw_text

        prompt = f"""Analyze this Indian legal contract and extract all clauses.
For each clause, provide a JSON array with objects containing:
- "section_number": string or null
- "clause_type": one of {[t.value for t in ClauseType]}
- "text": the clause text
- "risk_score": float 0.0-1.0 (0=safe, 1=very risky)
- "risk_level": "low", "medium", "high", or "critical"
- "risk_explanation": why this risk level
- "entities": list of {{"type": "...", "value": "..."}} for parties, dates, amounts
- "suggestions": list of {{"text": "...", "reason": "..."}} for improvements

Respond ONLY with valid JSON array. No markdown, no explanation.

CONTRACT TEXT:
{truncated}"""

        result = await self._call_groq(prompt)

        try:
            parsed = json.loads(result)
            if isinstance(parsed, list):
                return parsed
            return []
        except json.JSONDecodeError:
            logger.warning("clause_extraction_json_parse_failed")
            return []

    # ── Prompt Builders ───────────────────────────────────
    @staticmethod
    def _build_summary_prompt(clause_texts: str, language: str) -> str:
        lang_instruction = "Respond in Hindi." if language == "hi" else "Respond in English."
        return f"""Summarize this Indian legal contract. {lang_instruction}
Return JSON with: "summary" (string), "key_highlights" (list of strings),
"parties" (list of {{"name": "...", "role": "..."}}),
"financial_summary" (object or null), "compliance_summary" (object or null).
Respond ONLY with valid JSON.

CLAUSES:
{clause_texts[:8000]}"""

    @staticmethod
    def _build_redline_prompt(clause_text: str, clause_type: str) -> str:
        return f"""You are reviewing an Indian legal contract clause.
Clause type: {clause_type}
Original text: {clause_text}

Suggest improved text that:
1. Reduces legal risk for the reviewing party
2. Complies with Indian Contract Act 1872 and other applicable laws
3. Adds protective provisions where missing

Return JSON: {{"suggested_text": "...", "reasoning": "...", "indian_law_reference": "..."}}
Respond ONLY with valid JSON."""

    @staticmethod
    def _build_qa_prompt(question: str, context: str, language: str) -> str:
        lang_instruction = "Answer in Hindi." if language == "hi" else "Answer in English."
        return f"""Answer this question about Indian contracts. {lang_instruction}
Use the contract context below and Indian law knowledge.
Return JSON: {{"answer": "...", "sources": [{{"clause_type": "...", "text": "..."}}], "confidence": 0.0-1.0}}

CONTEXT:
{context[:8000]}

QUESTION: {question}"""

    @staticmethod
    def _score_to_level(score: float) -> str:
        if score >= 0.8:
            return RiskLevel.CRITICAL
        if score >= 0.6:
            return RiskLevel.HIGH
        if score >= 0.3:
            return RiskLevel.MEDIUM
        return RiskLevel.LOW
