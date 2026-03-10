# 📋 LegalMind India — Monorepo Structure & Coding Standards

> This document defines the exact directory structure, coding conventions, testing strategy, and CI/CD pipeline for the LegalMind India project. Every file has a purpose. Every convention has a reason.

---

## Monorepo Structure

```
legalmind/
├── .github/
│   ├── workflows/
│   │   ├── ci.yml                    # Main CI pipeline (lint, test, build)
│   │   ├── deploy-staging.yml        # Deploy to staging on merge to develop
│   │   ├── deploy-production.yml     # Deploy to production on release tag
│   │   └── ai-model-training.yml     # Triggered manually for model training
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── CODEOWNERS
│
├── apps/
│   ├── api/                          # FastAPI backend
│   │   ├── app/
│   │   │   ├── __init__.py
│   │   │   ├── main.py               # FastAPI app factory
│   │   │   ├── config.py             # Pydantic Settings (env-based config)
│   │   │   ├── dependencies.py       # FastAPI dependency injection
│   │   │   ├── middleware/
│   │   │   │   ├── __init__.py
│   │   │   │   ├── auth.py           # JWT + API key authentication
│   │   │   │   ├── rate_limit.py     # Token bucket rate limiting
│   │   │   │   ├── audit.py          # Request/response audit logging
│   │   │   │   ├── tenant.py         # Multi-tenant context injection
│   │   │   │   └── error_handler.py  # Global exception handlers
│   │   │   │
│   │   │   ├── routers/
│   │   │   │   ├── __init__.py
│   │   │   │   ├── auth.py           # /api/v1/auth/*
│   │   │   │   ├── contracts.py      # /api/v1/contracts/*
│   │   │   │   ├── analysis.py       # /api/v1/analysis/*
│   │   │   │   ├── compliance.py     # /api/v1/compliance/*
│   │   │   │   ├── templates.py      # /api/v1/templates/*
│   │   │   │   ├── knowledge.py      # /api/v1/knowledge/*
│   │   │   │   ├── billing.py        # /api/v1/billing/*
│   │   │   │   ├── admin.py          # /api/v1/admin/*
│   │   │   │   └── health.py         # /api/v1/health (liveness + readiness)
│   │   │   │
│   │   │   ├── models/               # SQLAlchemy ORM models
│   │   │   │   ├── __init__.py
│   │   │   │   ├── base.py           # Base model with audit fields
│   │   │   │   ├── organization.py
│   │   │   │   ├── user.py
│   │   │   │   ├── contract.py
│   │   │   │   ├── clause.py
│   │   │   │   ├── compliance.py
│   │   │   │   ├── template.py
│   │   │   │   ├── consent.py        # DPDPA consent records
│   │   │   │   └── stamp_duty.py
│   │   │   │
│   │   │   ├── schemas/              # Pydantic request/response schemas
│   │   │   │   ├── __init__.py
│   │   │   │   ├── auth.py
│   │   │   │   ├── contract.py
│   │   │   │   ├── analysis.py
│   │   │   │   ├── compliance.py
│   │   │   │   ├── template.py
│   │   │   │   ├── billing.py
│   │   │   │   └── common.py         # Pagination, error response, etc.
│   │   │   │
│   │   │   ├── services/             # Business logic layer
│   │   │   │   ├── __init__.py
│   │   │   │   ├── auth_service.py
│   │   │   │   ├── contract_service.py
│   │   │   │   ├── document_processor.py
│   │   │   │   ├── analysis_service.py
│   │   │   │   ├── compliance_service.py
│   │   │   │   ├── template_service.py
│   │   │   │   ├── billing_service.py
│   │   │   │   ├── knowledge_service.py
│   │   │   │   └── notification_service.py
│   │   │   │
│   │   │   ├── repositories/         # Data access layer (repository pattern)
│   │   │   │   ├── __init__.py
│   │   │   │   ├── base.py           # Generic CRUD repository
│   │   │   │   ├── contract_repo.py
│   │   │   │   ├── clause_repo.py
│   │   │   │   ├── compliance_repo.py
│   │   │   │   ├── template_repo.py
│   │   │   │   └── user_repo.py
│   │   │   │
│   │   │   ├── core/                 # Core utilities
│   │   │   │   ├── __init__.py
│   │   │   │   ├── security.py       # Password hashing, JWT, encryption
│   │   │   │   ├── database.py       # Async SQLAlchemy engine + session
│   │   │   │   ├── redis.py          # Redis connection pool
│   │   │   │   ├── storage.py        # MinIO/S3 file storage abstraction
│   │   │   │   ├── celery_app.py     # Celery configuration
│   │   │   │   ├── neo4j.py          # Neo4j driver wrapper
│   │   │   │   ├── qdrant.py         # Qdrant client wrapper
│   │   │   │   ├── exceptions.py     # Custom exception hierarchy
│   │   │   │   └── constants.py      # App-wide constants
│   │   │   │
│   │   │   └── tasks/                # Celery async tasks
│   │   │       ├── __init__.py
│   │   │       ├── document_tasks.py  # PDF/DOCX processing
│   │   │       ├── analysis_tasks.py  # AI analysis pipeline
│   │   │       ├── compliance_tasks.py # Compliance checking
│   │   │       └── notification_tasks.py
│   │   │
│   │   ├── migrations/               # Alembic migrations
│   │   │   ├── env.py
│   │   │   ├── script.py.mako
│   │   │   └── versions/
│   │   │       └── .gitkeep
│   │   │
│   │   ├── tests/
│   │   │   ├── conftest.py           # Fixtures: test DB, test client, factories
│   │   │   ├── factories.py          # Factory Boy model factories
│   │   │   ├── unit/
│   │   │   │   ├── test_auth_service.py
│   │   │   │   ├── test_contract_service.py
│   │   │   │   ├── test_document_processor.py
│   │   │   │   ├── test_compliance_service.py
│   │   │   │   └── test_analysis_service.py
│   │   │   ├── integration/
│   │   │   │   ├── test_contract_api.py
│   │   │   │   ├── test_compliance_api.py
│   │   │   │   ├── test_analysis_api.py
│   │   │   │   └── test_auth_api.py
│   │   │   └── e2e/
│   │   │       ├── test_contract_lifecycle.py
│   │   │       └── test_compliance_workflow.py
│   │   │
│   │   ├── pyproject.toml            # Python project config (poetry/hatch)
│   │   ├── Dockerfile
│   │   ├── Dockerfile.worker         # Celery worker image
│   │   └── alembic.ini
│   │
│   └── web/                          # Next.js 14 frontend
│       ├── src/
│       │   ├── app/                   # Next.js App Router
│       │   │   ├── (auth)/
│       │   │   │   ├── login/page.tsx
│       │   │   │   ├── signup/page.tsx
│       │   │   │   └── layout.tsx
│       │   │   ├── (dashboard)/
│       │   │   │   ├── layout.tsx     # Authenticated layout with sidebar
│       │   │   │   ├── page.tsx       # Dashboard home
│       │   │   │   ├── contracts/
│       │   │   │   │   ├── page.tsx
│       │   │   │   │   ├── [id]/page.tsx
│       │   │   │   │   ├── [id]/analysis/page.tsx
│       │   │   │   │   └── upload/page.tsx
│       │   │   │   ├── compliance/
│       │   │   │   │   ├── page.tsx
│       │   │   │   │   └── [id]/page.tsx
│       │   │   │   ├── templates/page.tsx
│       │   │   │   ├── knowledge/page.tsx
│       │   │   │   ├── settings/
│       │   │   │   │   ├── page.tsx
│       │   │   │   │   ├── billing/page.tsx
│       │   │   │   │   └── team/page.tsx
│       │   │   │   └── admin/page.tsx
│       │   │   ├── (marketing)/
│       │   │   │   ├── page.tsx       # Landing page
│       │   │   │   ├── pricing/page.tsx
│       │   │   │   └── layout.tsx
│       │   │   ├── api/               # Next.js API routes (BFF pattern)
│       │   │   │   └── auth/[...nextauth]/route.ts
│       │   │   ├── layout.tsx         # Root layout
│       │   │   └── globals.css
│       │   │
│       │   ├── components/
│       │   │   ├── ui/                # shadcn/ui components (auto-generated)
│       │   │   │   ├── button.tsx
│       │   │   │   ├── card.tsx
│       │   │   │   ├── dialog.tsx
│       │   │   │   ├── dropdown-menu.tsx
│       │   │   │   ├── input.tsx
│       │   │   │   ├── table.tsx
│       │   │   │   └── ...
│       │   │   ├── layout/
│       │   │   │   ├── sidebar.tsx
│       │   │   │   ├── header.tsx
│       │   │   │   ├── breadcrumbs.tsx
│       │   │   │   └── mobile-nav.tsx
│       │   │   ├── contracts/
│       │   │   │   ├── contract-list.tsx
│       │   │   │   ├── contract-card.tsx
│       │   │   │   ├── upload-zone.tsx
│       │   │   │   └── contract-viewer.tsx
│       │   │   ├── analysis/
│       │   │   │   ├── risk-score-badge.tsx
│       │   │   │   ├── clause-panel.tsx
│       │   │   │   ├── compliance-status.tsx
│       │   │   │   └── ai-suggestions.tsx
│       │   │   ├── compliance/
│       │   │   │   ├── compliance-dashboard.tsx
│       │   │   │   ├── regulation-card.tsx
│       │   │   │   └── compliance-timeline.tsx
│       │   │   ├── ai/
│       │   │   │   ├── chat-interface.tsx
│       │   │   │   ├── chat-message.tsx
│       │   │   │   └── source-citation.tsx
│       │   │   └── shared/
│       │   │       ├── loading-skeleton.tsx
│       │   │       ├── error-boundary.tsx
│       │   │       ├── empty-state.tsx
│       │   │       └── file-upload.tsx
│       │   │
│       │   ├── lib/
│       │   │   ├── api-client.ts      # Typed API client (fetch wrapper)
│       │   │   ├── auth.ts            # NextAuth configuration
│       │   │   ├── utils.ts           # Utility functions
│       │   │   └── constants.ts
│       │   │
│       │   ├── hooks/
│       │   │   ├── use-contracts.ts   # React Query hooks for contracts
│       │   │   ├── use-analysis.ts
│       │   │   ├── use-compliance.ts
│       │   │   ├── use-auth.ts
│       │   │   └── use-debounce.ts
│       │   │
│       │   ├── stores/
│       │   │   ├── contract-store.ts  # Zustand stores
│       │   │   ├── ui-store.ts
│       │   │   └── auth-store.ts
│       │   │
│       │   └── types/
│       │       ├── contract.ts        # TypeScript interfaces
│       │       ├── analysis.ts
│       │       ├── compliance.ts
│       │       ├── user.ts
│       │       └── api.ts             # API response types
│       │
│       ├── __tests__/
│       │   ├── components/
│       │   │   ├── contract-list.test.tsx
│       │   │   ├── risk-score-badge.test.tsx
│       │   │   └── chat-interface.test.tsx
│       │   ├── hooks/
│       │   │   └── use-contracts.test.ts
│       │   └── e2e/
│       │       ├── contract-upload.spec.ts   # Playwright tests
│       │       ├── contract-analysis.spec.ts
│       │       └── compliance-check.spec.ts
│       │
│       ├── public/
│       │   ├── logo.svg
│       │   └── og-image.png
│       ├── next.config.js
│       ├── tailwind.config.ts
│       ├── tsconfig.json
│       ├── package.json
│       ├── Dockerfile
│       └── playwright.config.ts
│
├── packages/
│   └── shared/                        # Shared types and utilities
│       ├── src/
│       │   ├── types/                 # Shared TypeScript types
│       │   │   └── index.ts
│       │   └── constants/
│       │       └── index.ts
│       ├── package.json
│       └── tsconfig.json
│
├── ai/                                # AI/ML services
│   ├── training/
│   │   ├── datasets/
│   │   │   ├── clause_classification/
│   │   │   │   ├── prepare_data.py
│   │   │   │   └── augment_data.py
│   │   │   ├── ner/
│   │   │   │   ├── prepare_data.py
│   │   │   │   └── annotation_schema.json
│   │   │   └── llm/
│   │   │       ├── prepare_sft_data.py
│   │   │       └── quality_filter.py
│   │   │
│   │   ├── scripts/
│   │   │   ├── train_inlegalbert.py    # Clause classification + NER
│   │   │   ├── train_llm_qlora.py      # Llama 3.1 8B fine-tuning
│   │   │   ├── train_embeddings.py     # multilingual-e5 fine-tuning
│   │   │   ├── evaluate_models.py      # Evaluation suite
│   │   │   └── export_model.py         # Export to TorchServe/vLLM format
│   │   │
│   │   ├── configs/
│   │   │   ├── inlegalbert_config.yaml
│   │   │   ├── llm_qlora_config.yaml
│   │   │   └── embedding_config.yaml
│   │   │
│   │   └── notebooks/
│   │       ├── 01_data_exploration.ipynb
│   │       ├── 02_model_evaluation.ipynb
│   │       └── 03_error_analysis.ipynb
│   │
│   ├── serving/
│   │   ├── torchserve/
│   │   │   ├── handler.py             # Custom TorchServe handler
│   │   │   ├── model_store/
│   │   │   └── config.properties
│   │   ├── vllm/
│   │   │   ├── serve.py               # vLLM serving script
│   │   │   └── Dockerfile
│   │   └── embedding/
│   │       ├── serve.py               # Embedding service
│   │       └── Dockerfile
│   │
│   ├── pipelines/
│   │   ├── __init__.py
│   │   ├── document_pipeline.py       # Full document → analysis pipeline
│   │   ├── clause_extractor.py        # Clause boundary detection + classification
│   │   ├── entity_extractor.py        # Indian legal NER
│   │   ├── risk_scorer.py             # Multi-factor risk scoring
│   │   ├── compliance_checker.py      # Regulation-specific checks
│   │   ├── summarizer.py              # Contract summarization (EN + HI)
│   │   └── qa_engine.py               # GraphRAG Q&A engine
│   │
│   ├── tests/
│   │   ├── test_clause_extractor.py
│   │   ├── test_entity_extractor.py
│   │   ├── test_risk_scorer.py
│   │   ├── test_compliance_checker.py
│   │   └── fixtures/
│   │       ├── sample_contract_en.txt
│   │       ├── sample_contract_hi.txt
│   │       └── expected_clauses.json
│   │
│   └── pyproject.toml
│
├── infra/                             # Infrastructure as Code
│   ├── docker/
│   │   ├── docker-compose.yml         # Local development (all services)
│   │   ├── docker-compose.gpu.yml     # Local with GPU for AI inference
│   │   └── docker-compose.test.yml    # CI/CD test environment
│   │
│   ├── kubernetes/
│   │   ├── base/
│   │   │   ├── namespace.yaml
│   │   │   ├── api-deployment.yaml
│   │   │   ├── web-deployment.yaml
│   │   │   ├── worker-deployment.yaml
│   │   │   ├── ai-serving-deployment.yaml
│   │   │   ├── postgres-statefulset.yaml
│   │   │   ├── redis-deployment.yaml
│   │   │   ├── neo4j-statefulset.yaml
│   │   │   ├── qdrant-statefulset.yaml
│   │   │   └── ingress.yaml
│   │   ├── overlays/
│   │   │   ├── staging/
│   │   │   └── production/
│   │   └── kustomization.yaml
│   │
│   ├── terraform/                     # AWS Mumbai region
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   ├── outputs.tf
│   │   ├── modules/
│   │   │   ├── vpc/
│   │   │   ├── eks/
│   │   │   ├── rds/
│   │   │   ├── elasticache/
│   │   │   ├── s3/
│   │   │   └── monitoring/
│   │   └── environments/
│   │       ├── staging.tfvars
│   │       └── production.tfvars
│   │
│   └── scripts/
│       ├── setup-local.sh             # One-command local setup
│       ├── seed-data.sh               # Seed development data
│       ├── run-migrations.sh
│       └── backup-db.sh
│
├── data/                              # Data assets (not in git, .gitignore'd)
│   ├── .gitkeep
│   ├── raw/                           # Raw contract documents
│   ├── processed/                     # Processed training data
│   ├── models/                        # Trained model artifacts
│   └── regulations/                   # Indian regulation text files
│
├── docs/
│   ├── api/                           # Auto-generated API docs (OpenAPI)
│   ├── architecture/                  # Architecture Decision Records
│   │   ├── ADR-001-monorepo.md
│   │   ├── ADR-002-fastapi-over-django.md
│   │   ├── ADR-003-graphrag.md
│   │   └── ADR-004-multi-tenancy.md
│   ├── runbooks/
│   │   ├── incident-response.md
│   │   ├── scaling-guide.md
│   │   └── model-deployment.md
│   └── onboarding.md
│
├── .env.example                       # Environment variable template
├── .gitignore
├── .pre-commit-config.yaml            # Pre-commit hooks
├── Makefile                           # Common development commands
├── README.md                          # Project overview + quickstart
└── turbo.json                         # Turborepo config (if using monorepo tooling)
```

---

## Coding Standards

### Python (Backend + AI)

#### Style & Formatting

```
Tools:
├── Formatter: ruff format (line-length: 120)
├── Linter: ruff check (with rules: E, W, F, I, N, UP, ANN, B, SIM, ERA)
├── Type Checker: mypy (strict mode)
├── Import Sorter: ruff (isort-compatible)
└── Pre-commit: All above run on every commit
```

#### Conventions

```python
# 1. All functions MUST have type annotations
def analyze_contract(
    contract_id: UUID,
    *,                                    # Force keyword args
    include_compliance: bool = True,
    language: str = "en",
) -> ContractAnalysis:
    ...

# 2. All public functions MUST have docstrings (Google style)
def extract_clauses(document: Document) -> list[Clause]:
    """Extract and classify clauses from a legal document.

    Uses InLegalBERT for clause boundary detection and classification.
    Supports 30+ Indian clause types including GST, TDS, and DPDPA clauses.

    Args:
        document: Parsed document with sections and text content.

    Returns:
        List of classified clauses with confidence scores.

    Raises:
        DocumentProcessingError: If document text is empty or corrupted.
        ModelInferenceError: If the ML model fails to respond.
    """
    ...

# 3. Use custom exceptions, NEVER bare except
class LegalMindError(Exception):
    """Base exception for all LegalMind errors."""
    pass

class ContractNotFoundError(LegalMindError):
    """Contract does not exist or user lacks access."""
    pass

class ComplianceCheckError(LegalMindError):
    """Failed to run compliance check."""
    pass

# 4. Use Pydantic for ALL data validation
class ContractUploadRequest(BaseModel):
    """Request schema for contract upload."""
    
    model_config = ConfigDict(strict=True)
    
    title: str = Field(..., min_length=1, max_length=500)
    document_type: ContractType
    language: Language = Language.ENGLISH
    tags: list[str] = Field(default_factory=list, max_length=20)
    
    @field_validator("title")
    @classmethod
    def sanitize_title(cls, v: str) -> str:
        return v.strip()

# 5. Repository pattern for data access
class ContractRepository:
    """Data access layer for contracts. All DB queries go here."""
    
    def __init__(self, session: AsyncSession) -> None:
        self._session = session
    
    async def get_by_id(
        self, contract_id: UUID, org_id: UUID
    ) -> Contract | None:
        """Get contract by ID within organization scope."""
        stmt = (
            select(Contract)
            .where(Contract.id == contract_id)
            .where(Contract.organization_id == org_id)
            .where(Contract.deleted_at.is_(None))
        )
        result = await self._session.execute(stmt)
        return result.scalar_one_or_none()

# 6. Service layer for business logic
class ContractService:
    """Business logic for contract operations."""
    
    def __init__(
        self,
        contract_repo: ContractRepository,
        storage: StorageClient,
        task_queue: CeleryApp,
    ) -> None:
        self._repo = contract_repo
        self._storage = storage
        self._tasks = task_queue
    
    async def upload_contract(
        self,
        request: ContractUploadRequest,
        file: UploadFile,
        user: User,
    ) -> Contract:
        """Upload and queue a contract for processing."""
        # Validate file type
        if file.content_type not in ALLOWED_CONTENT_TYPES:
            raise InvalidFileTypeError(file.content_type)
        
        # Upload to object storage
        storage_key = await self._storage.upload(
            file=file,
            prefix=f"contracts/{user.organization_id}",
        )
        
        # Create DB record
        contract = await self._repo.create(
            title=request.title,
            storage_key=storage_key,
            organization_id=user.organization_id,
            uploaded_by=user.id,
        )
        
        # Queue async processing
        self._tasks.send_task(
            "document_tasks.process_contract",
            args=[str(contract.id)],
        )
        
        return contract
```

#### Testing Standards (Python)

```python
# tests/conftest.py — Shared fixtures
import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

@pytest.fixture
async def db_session() -> AsyncGenerator[AsyncSession, None]:
    """Provide a clean database session for each test."""
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    async with AsyncSessionLocal() as session:
        yield session
    
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)

@pytest.fixture
async def client(db_session: AsyncSession) -> AsyncGenerator[AsyncClient, None]:
    """Provide an async test client."""
    app.dependency_overrides[get_session] = lambda: db_session
    async with AsyncClient(app=app, base_url="http://test") as client:
        yield client

# Unit test example
class TestContractService:
    """Tests for ContractService business logic."""
    
    async def test_upload_contract_success(
        self,
        contract_service: ContractService,
        mock_storage: MagicMock,
        mock_celery: MagicMock,
        sample_user: User,
    ) -> None:
        """Should upload file, create record, and queue processing."""
        # Arrange
        request = ContractUploadRequest(title="NDA Agreement")
        file = create_test_upload_file("test.pdf", "application/pdf")
        
        # Act
        result = await contract_service.upload_contract(
            request=request, file=file, user=sample_user
        )
        
        # Assert
        assert result.title == "NDA Agreement"
        assert result.organization_id == sample_user.organization_id
        mock_storage.upload.assert_called_once()
        mock_celery.send_task.assert_called_once_with(
            "document_tasks.process_contract",
            args=[str(result.id)],
        )
    
    async def test_upload_contract_invalid_file_type(
        self,
        contract_service: ContractService,
        sample_user: User,
    ) -> None:
        """Should reject files with unsupported content types."""
        request = ContractUploadRequest(title="NDA")
        file = create_test_upload_file("test.exe", "application/x-executable")
        
        with pytest.raises(InvalidFileTypeError):
            await contract_service.upload_contract(
                request=request, file=file, user=sample_user
            )

# Integration test example
class TestContractAPI:
    """Integration tests for /api/v1/contracts endpoints."""
    
    async def test_create_contract_authenticated(
        self,
        client: AsyncClient,
        auth_headers: dict[str, str],
    ) -> None:
        """Authenticated user should be able to upload a contract."""
        files = {"file": ("test.pdf", b"fake-pdf-content", "application/pdf")}
        data = {"title": "Service Agreement", "document_type": "service"}
        
        response = await client.post(
            "/api/v1/contracts/upload",
            files=files,
            data=data,
            headers=auth_headers,
        )
        
        assert response.status_code == 201
        body = response.json()
        assert body["title"] == "Service Agreement"
        assert body["status"] == "processing"
        assert "id" in body
    
    async def test_create_contract_unauthenticated(
        self, client: AsyncClient
    ) -> None:
        """Unauthenticated request should return 401."""
        response = await client.post("/api/v1/contracts/upload")
        assert response.status_code == 401
```

### TypeScript (Frontend)

#### Style & Formatting

```
Tools:
├── Formatter: Prettier (printWidth: 100, singleQuote: true)
├── Linter: ESLint (next/core-web-vitals + typescript-eslint strict)
├── Type Checker: TypeScript strict mode
└── Pre-commit: All above run on every commit
```

#### Conventions

```typescript
// 1. Interface over type for objects (unless union needed)
interface Contract {
  id: string;
  title: string;
  status: ContractStatus;
  riskScore: number | null;
  uploadedAt: string;
  analyzedAt: string | null;
}

// 2. Enum-like unions (not TypeScript enums)
type ContractStatus = 'uploading' | 'processing' | 'analyzed' | 'error';

// 3. React components: named exports, explicit return types
export function ContractCard({ contract, onSelect }: ContractCardProps): JSX.Element {
  ...
}

// 4. Custom hooks for all API interactions
export function useContracts(filters?: ContractFilters) {
  return useQuery({
    queryKey: ['contracts', filters],
    queryFn: () => apiClient.contracts.list(filters),
    staleTime: 30_000,
  });
}

// 5. Error boundaries for every major section
export function ContractAnalysisPage(): JSX.Element {
  return (
    <ErrorBoundary fallback={<AnalysisErrorFallback />}>
      <Suspense fallback={<AnalysisSkeleton />}>
        <ContractAnalysis />
      </Suspense>
    </ErrorBoundary>
  );
}

// 6. Server components by default, 'use client' only when needed
// page.tsx — server component (data fetching)
// interactive-widget.tsx — 'use client' (event handlers, state)
```

#### Testing Standards (Frontend)

```typescript
// Component tests with Vitest + React Testing Library
describe('ContractCard', () => {
  it('renders contract title and status', () => {
    const contract = createMockContract({ title: 'NDA', status: 'analyzed' });
    render(<ContractCard contract={contract} onSelect={vi.fn()} />);
    
    expect(screen.getByText('NDA')).toBeInTheDocument();
    expect(screen.getByText('Analyzed')).toBeInTheDocument();
  });

  it('shows risk score badge when analysis is complete', () => {
    const contract = createMockContract({ riskScore: 72, status: 'analyzed' });
    render(<ContractCard contract={contract} onSelect={vi.fn()} />);
    
    expect(screen.getByTestId('risk-score')).toHaveTextContent('72');
  });

  it('calls onSelect when clicked', async () => {
    const onSelect = vi.fn();
    const contract = createMockContract();
    render(<ContractCard contract={contract} onSelect={onSelect} />);
    
    await userEvent.click(screen.getByRole('article'));
    expect(onSelect).toHaveBeenCalledWith(contract.id);
  });
});

// E2E tests with Playwright
test('contract upload and analysis flow', async ({ page }) => {
  await page.goto('/contracts/upload');
  
  // Upload a contract
  const fileChooser = page.locator('[data-testid="upload-zone"]');
  await fileChooser.setInputFiles('fixtures/sample-nda.pdf');
  
  await page.getByRole('button', { name: 'Upload' }).click();
  
  // Wait for processing
  await expect(page.getByText('Processing...')).toBeVisible();
  await expect(page.getByText('Analysis Complete')).toBeVisible({ timeout: 30000 });
  
  // Verify analysis results
  await expect(page.getByTestId('risk-score')).toBeVisible();
  await expect(page.getByTestId('clause-list')).toBeVisible();
});
```

---

## Git Workflow

```
Branching Strategy: GitHub Flow (simplified)

main           ─────────────────────────────────────────────►
                    ↑           ↑           ↑
                    │           │           │
feature/xxx    ────┘       ────┘       ────┘
bugfix/xxx     ────────────┘
hotfix/xxx     ─────────────────────────┘

Branch naming:
├── feature/LM-123-contract-upload
├── bugfix/LM-456-fix-clause-extraction
├── hotfix/LM-789-fix-auth-bypass
└── chore/LM-101-update-dependencies

Commit messages (Conventional Commits):
├── feat(api): add contract upload endpoint
├── fix(ai): handle empty document in clause extractor
├── test(compliance): add DPDPA compliance check tests
├── docs(architecture): update system diagram
├── refactor(api): extract contract validation to service layer
├── chore(deps): update FastAPI to 0.115.0
└── perf(ai): optimize InLegalBERT inference batch size

PR Rules:
├── Minimum 1 approval required
├── All CI checks must pass
├── No direct pushes to main
├── Squash merge only
└── PR description must include:
    ├── What changed
    ├── Why it changed
    ├── How to test
    └── Screenshots (if UI change)
```

---

## CI/CD Pipeline

```yaml
# Triggered on: push to any branch, PR to main
CI Pipeline:
├── Stage 1: Lint & Format Check (parallel)
│   ├── Python: ruff check + ruff format --check + mypy
│   └── TypeScript: eslint + prettier --check + tsc --noEmit
│
├── Stage 2: Unit Tests (parallel)
│   ├── Python: pytest tests/unit/ --cov=app --cov-report=xml
│   └── TypeScript: vitest run --coverage
│
├── Stage 3: Integration Tests
│   ├── Start Docker Compose (PostgreSQL, Redis, Neo4j, Qdrant)
│   ├── Run migrations
│   ├── Python: pytest tests/integration/
│   └── Teardown
│
├── Stage 4: Build (parallel)
│   ├── Docker: Build API image
│   ├── Docker: Build Worker image
│   ├── Docker: Build AI Serving image
│   └── Next.js: Build frontend
│
└── Stage 5: E2E Tests (on PR to main only)
    ├── Deploy to ephemeral environment
    ├── Playwright: Run e2e test suite
    └── Teardown

# Coverage Requirements:
├── Backend: > 80% line coverage
├── Frontend: > 70% line coverage
├── AI pipelines: > 75% line coverage
└── PR must not decrease coverage
```

---

## Environment Variables

```bash
# .env.example — Template for all required env vars

# === Application ===
APP_ENV=development                    # development | staging | production
APP_SECRET_KEY=change-me-in-production
APP_CORS_ORIGINS=http://localhost:3000

# === Database ===
DATABASE_URL=postgresql+asyncpg://legalmind:password@localhost:5432/legalmind
DATABASE_POOL_SIZE=20
DATABASE_MAX_OVERFLOW=10

# === Redis ===
REDIS_URL=redis://localhost:6379/0

# === Object Storage ===
MINIO_ENDPOINT=localhost:9000
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET=legalmind-documents

# === Neo4j ===
NEO4J_URI=bolt://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=password

# === Qdrant ===
QDRANT_URL=http://localhost:6333
QDRANT_COLLECTION=legalmind_embeddings

# === AI Services ===
TORCHSERVE_URL=http://localhost:8080
VLLM_URL=http://localhost:8000
EMBEDDING_SERVICE_URL=http://localhost:8001

# === Auth ===
JWT_SECRET=change-me
JWT_ALGORITHM=HS256
JWT_EXPIRATION_MINUTES=60

# === Razorpay ===
RAZORPAY_KEY_ID=rzp_test_xxx
RAZORPAY_KEY_SECRET=xxx

# === Monitoring ===
SENTRY_DSN=
LOG_LEVEL=INFO
```

---

## Development Commands (Makefile)

```makefile
# Quick reference for common development tasks

setup:              # First-time setup (install deps, create DB, run migrations)
dev:                # Start all services (docker-compose up + hot reload)
dev-api:            # Start only API server with hot reload
dev-web:            # Start only Next.js frontend
test:               # Run all tests
test-unit:          # Run unit tests only
test-integration:   # Run integration tests (needs Docker)
test-e2e:           # Run Playwright E2E tests
lint:               # Run all linters
format:             # Auto-format all code
typecheck:          # Run type checkers (mypy + tsc)
migrate:            # Run database migrations
migrate-create:     # Create a new migration
seed:               # Seed database with sample data
docker-build:       # Build all Docker images
docker-up:          # Start all Docker services
docker-down:        # Stop all Docker services
train-models:       # Run model training pipeline
serve-models:       # Start AI model serving
clean:              # Remove all generated files, caches, volumes
```
