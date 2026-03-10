"""LegalMind India — Analysis Router."""

from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db_session
from app.middleware.auth import AuthenticatedUser
from app.schemas.analysis import (
    ClauseResponse,
    QueryRequest,
    QueryResponse,
    RedlineRequest,
    RedlineSuggestion,
    RiskReport,
    SummarizeRequest,
    SummaryResponse,
)
from app.services.analysis_service import AnalysisService

router = APIRouter(prefix="/analysis", tags=["analysis"])


@router.post("/{contract_id}/analyze", response_model=list[ClauseResponse])
async def analyze_contract(
    contract_id: UUID,
    current_user: AuthenticatedUser,
    session: AsyncSession = Depends(get_db_session)
):
    """Run AI clause extraction and risk analysis on a contract.

    This triggers document text extraction → clause segmentation → risk scoring.
    """
    from app.core.storage import download_file
    from app.repositories.contract_repo import ContractVersionRepository
    from app.services.document_processor import DocumentProcessor

    # Get latest version and extract text
    version_repo = ContractVersionRepository(session)
    version = await version_repo.get_latest(contract_id)
    if version is None:
        from app.core.exceptions import ContractNotFoundError
        raise ContractNotFoundError()

    import asyncio
    loop = asyncio.get_event_loop()
    content = await loop.run_in_executor(None, download_file, version.file_path)
    raw_text = await DocumentProcessor.extract_text(content, version.mime_type)

    svc = AnalysisService(session)
    return await svc.extract_clauses(
        contract_id, org_id=current_user.org_id, raw_text=raw_text
    )


@router.get("/{contract_id}/risk", response_model=RiskReport)
async def get_risk_report(
    contract_id: UUID,
    current_user: AuthenticatedUser,
    session: AsyncSession = Depends(get_db_session)
):
    """Get the risk analysis report for a contract."""
    svc = AnalysisService(session)
    return await svc.get_risk_report(contract_id, org_id=current_user.org_id)


@router.post("/summarize", response_model=SummaryResponse)
async def summarize_contract(
    req: SummarizeRequest,
    current_user: AuthenticatedUser,
    session: AsyncSession = Depends(get_db_session)
):
    """Generate an AI summary of a contract."""
    svc = AnalysisService(session)
    return await svc.summarize(
        req.contract_id, org_id=current_user.org_id, language=req.language
    )


@router.post("/redline", response_model=list[RedlineSuggestion])
async def generate_redlines(
    req: RedlineRequest,
    current_user: AuthenticatedUser,
    session: AsyncSession = Depends(get_db_session)
):
    """Generate AI redline suggestions for risky clauses."""
    svc = AnalysisService(session)
    return await svc.generate_redlines(
        req.contract_id, org_id=current_user.org_id, clause_ids=req.clause_ids
    )


@router.post("/query", response_model=QueryResponse)
async def query_contracts(
    req: QueryRequest,
    current_user: AuthenticatedUser,
    session: AsyncSession = Depends(get_db_session)
):
    """Ask a natural language question about your contracts (GraphRAG)."""
    svc = AnalysisService(session)
    return await svc.query(req, org_id=current_user.org_id)
