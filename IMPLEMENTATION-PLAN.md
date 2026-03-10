# 📋 LegalMind India — Implementation Plan

> Detailed, phased implementation plan. Every task has acceptance criteria, estimated effort, and dependencies. This is the engineering roadmap, not a wish list.

---

## Phase 0: Foundation & DevOps (Week 1)
> Get the boring stuff right first. Every production system starts here.

### 0.1 Repository & CI/CD Setup
- [ ] **Initialize monorepo structure** (2h)
  ```
  legalmind/
  ├── apps/
  │   ├── api/              # FastAPI backend
  │   ├── web/              # Next.js frontend
  │   └── worker/           # Celery workers
  ├── packages/
  │   ├── db/               # SQLAlchemy models, migrations
  │   ├── ml/               # ML model serving, training scripts
  │   ├── shared/           # Shared types, utils, constants
  │   └── indian-regulations/  # Regulatory data, rules engine
  ├── infrastructure/
  │   ├── docker/           # Dockerfiles
  │   ├── docker-compose.yml
  │   ├── k8s/              # Kubernetes manifests (prod)
  │   └── terraform/        # IaC for AWS/Azure India
  ├── tests/
  │   ├── unit/
  │   ├── integration/
  │   └── e2e/
  ├── scripts/
  │   ├── seed_regulations.py
  │   ├── seed_templates.py
  │   └── benchmark.py
  ├── .github/workflows/
  ├── pyproject.toml
  ├── Makefile
  └── README.md
  ```
  **AC**: `make setup` brings up entire dev environment. Monorepo linting works.

- [ ] **Docker Compose for local dev** (3h)
  - Services: PostgreSQL 16, Neo4j 5.x, Qdrant, Redis 7, MinIO, Mailhog
  - Health checks for all services
  - Volume mounts for persistence
  - `.env.example` with all required variables
  **AC**: `docker compose up -d` starts all infra. `make health` shows all green.

- [ ] **GitHub Actions CI pipeline** (3h)
  - Lint (ruff for Python, ESLint for TypeScript)
  - Type check (mypy for Python, tsc for TypeScript)
  - Unit tests (pytest for Python, Vitest for TypeScript)
  - Integration tests (against Docker services)
  - Build Docker images
  - Security scanning (Snyk/Trivy)
  **AC**: PR cannot be merged without green CI. Pipeline runs in <5 minutes.

- [ ] **Pre-commit hooks** (1h)
  - ruff format + ruff check
  - mypy
  - ESLint + Prettier
  - Conventional commits validation
  **AC**: `git commit` fails on unformatted code.

### 0.2 Backend Foundation
- [ ] **FastAPI project scaffold** (3h)
  - App factory pattern
  - Dependency injection setup
  - Middleware: CORS, request ID, logging, timing, tenant context
  - Exception handlers (structured error responses)
  - Health check endpoints (`/health`, `/ready`)
  - OpenAPI schema customization
  **AC**: `GET /health` returns 200 with DB/Redis/Neo4j status. OpenAPI docs render at `/docs`.

- [ ] **PostgreSQL setup with Alembic migrations** (4h)
  - SQLAlchemy 2.0 async models
  - Alembic migration setup with auto-generation
  - Row-Level Security policies for multi-tenancy
  - Seed migration with initial schema
  - Connection pooling (asyncpg)
  **AC**: `alembic upgrade head` creates all tables. RLS prevents cross-tenant access in tests.

- [ ] **Authentication service** (6h)
  - JWT RS256 token issuance + refresh token rotation
  - Password hashing (argon2)
  - Email + password signup/login
  - Google OAuth2 + Microsoft OAuth2
  - API key management for integrations
  - RBAC middleware (owner/admin/reviewer/analyst/viewer)
  - Rate limiting per user/org (Redis token bucket)
  **AC**: Full auth flow works. RBAC correctly gates endpoints. Rate limit returns 429.

- [ ] **Multi-tenancy middleware** (3h)
  - Extract org_id from JWT claims
  - Set PostgreSQL session variable for RLS
  - Validate org subscription status
  - Tenant-scoped dependency injection
  **AC**: User from org A cannot access org B's data. Query plan shows RLS filter.

- [ ] **Audit logging service** (2h)
  - Async audit log writes (don't block request)
  - Structured JSON logs with action, resource, user, IP, timestamp
  - Log to PostgreSQL (partitioned by month)
  - Log to structured log output (for Loki ingestion)
  **AC**: Every state-changing API call creates an audit log entry.

### 0.3 Frontend Foundation
- [ ] **Next.js 14 project scaffold** (3h)
  - App Router setup
  - TypeScript strict mode
  - Tailwind CSS + shadcn/ui installation + theme customization
  - Custom color palette (Bharatiya Legal design system)
  - Font setup (Inter + Noto Sans Devanagari)
  - Dark mode support
  **AC**: `npm run dev` starts. Design system colors applied. Font rendering correct for Hindi.

- [ ] **Authentication flow (frontend)** (4h)
  - Login page (email + Google + Microsoft)
  - Signup + onboarding flow
  - Protected routes middleware
  - JWT storage (httpOnly cookies)
  - Refresh token rotation
  **AC**: Login → dashboard redirect works. Token refresh is transparent.

- [ ] **Layout shell** (3h)
  - Sidebar navigation (collapsible on mobile)
  - Top bar with org switcher, notifications, user menu
  - Language toggle (EN/हिं)
  - Mobile-responsive layout
  - Breadcrumbs
  **AC**: Dashboard shell renders on mobile (375px) and desktop. Language toggle switches all static text.

- [ ] **API client setup** (2h)
  - Axios/fetch wrapper with auth headers
  - React Query configuration (stale time, retry, error handling)
  - Type-safe API client generated from OpenAPI schema
  - Loading/error states as reusable components
  **AC**: API calls include auth headers. Type errors caught at compile time.

---

## Phase 1: Document Processing Pipeline (Week 2-3)
> The ingestion pipeline is the foundation. Everything depends on reliable document parsing.

### 1.1 Document Upload & Storage
- [ ] **File upload API** (3h)
  - Multipart upload with progress tracking
  - File type validation (PDF, DOCX, DOC, images)
  - File size limits (50MB per file, configurable per tier)
  - Virus scanning (ClamAV integration)
  - SHA-256 hash for dedup and integrity
  - Store in MinIO/S3 with tenant-scoped paths
  **AC**: Upload 20MB PDF successfully. Reject .exe file. Duplicate detected by hash.

- [ ] **Frontend upload component** (3h)
  - Drag-and-drop zone
  - Camera capture (mobile — snap contract photo)
  - Upload progress bar
  - Multi-file upload support
  - File type icons and previews
  **AC**: Drag-drop works. Camera capture triggers on mobile. Progress bar accurate.

### 1.2 PDF Parsing
- [ ] **Layout-aware PDF extraction** (6h)
  - PyMuPDF for text extraction
  - Camelot/pdfplumber for table extraction
  - Header/footer detection and removal
  - Page number handling
  - Multi-column layout detection
  - Watermark/stamp removal
  **AC**: Extract clean text from 10 sample Indian contracts. Tables extracted as structured data. Headers removed.

- [ ] **DOCX parsing** (3h)
  - python-docx for structured extraction
  - Style-aware parsing (heading levels, bold, italic)
  - Table extraction with merged cell handling
  - Embedded image extraction
  - Track changes detection
  **AC**: Parse DOCX with complex Indian contract formatting. Heading hierarchy preserved.

- [ ] **OCR pipeline for scanned documents** (6h)
  - Tesseract for English text
  - Bhashini API integration for Hindi/regional language OCR
  - Image preprocessing (deskew, denoise, binarize)
  - Layout analysis before OCR
  - Confidence scoring per page
  - Fallback: Flag low-confidence pages for manual review
  **AC**: OCR a scanned Hindi contract with >90% character accuracy. Mixed Hindi-English OCR works.

### 1.3 Legal Document Structuring
- [ ] **Section segmentation** (4h)
  - Rule-based section number detection (1., 1.1, 1.1(a), Schedule I, Annexure A)
  - Heading detection using formatting cues
  - Nested section hierarchy construction
  - Handle Indian contract formatting quirks (WHEREAS clauses, NOW THEREFORE)
  **AC**: Correctly identify 95%+ of section boundaries in 20 sample Indian contracts.

- [ ] **Clause boundary detection** (4h)
  - Sentence-level splitting with legal-aware rules
  - Clause grouping by semantic similarity
  - Handle multi-paragraph clauses
  - Cross-reference detection ("Subject to Section 5.2(a)")
  **AC**: Clauses correctly isolated. Cross-references linked. No orphan fragments.

- [ ] **Metadata extraction** (3h)
  - Party name extraction (from preamble/definitions)
  - Date extraction (effective date, termination date) — DD/MM/YYYY aware
  - Monetary value extraction (₹, Rs., lakhs, crores)
  - Contract type classification
  - Jurisdiction extraction
  - GSTIN/PAN/CIN pattern matching
  **AC**: From 20 sample contracts, extract parties, dates, values with >90% accuracy.

### 1.4 Document Processing Tests
- [ ] **Unit tests for parsers** (4h)
  - PDF parser: 10 varied Indian contracts (vendor, employment, NDA, rental, govt tender)
  - DOCX parser: 5 varied formats
  - OCR: 5 scanned documents (English, Hindi, mixed)
  - Section segmenter: edge cases (no section numbers, Schedule attachments)
  - Metadata extractor: INR format variations (₹1,00,000 vs Rs. 1 Lakh)
  **AC**: >90% test coverage on parsing module. All edge cases documented.

- [ ] **Integration test: Full pipeline** (3h)
  - Upload → Parse → Segment → Extract → Store (PostgreSQL + MinIO)
  - Verify stored data matches expected structure
  - Test with corrupt files, empty files, password-protected PDFs
  - Performance: <30 seconds for a 50-page contract
  **AC**: End-to-end pipeline test passes. Error handling for bad files is graceful.

---

## Phase 2: AI Model Training & Serving (Week 4-6)
> The AI brain of LegalMind. Fine-tune on Indian legal corpus.

### 2.1 Training Data Preparation
- [ ] **Curate Indian legal dataset** (8h)
  - Download Indian Kanoon judgment corpus (Supreme Court + High Courts)
  - Download CUAD dataset and map to Indian clause types
  - Download LEDGAR dataset (filter relevant clause categories)
  - Collect government tender documents from CPPP portal
  - Scrape MCA filings for sample contract language
  **AC**: Dataset directory with organized raw data. Provenance documented. >20K documents total.

- [ ] **Indian clause annotation pipeline** (12h)
  - Build annotation tool (or use Label Studio)
  - Define annotation guidelines for 30+ Indian clause types
  - GPT-4 pre-annotation (generate initial labels, human reviews)
  - Quality control: dual annotation on 500 samples, measure inter-annotator agreement
  - Final dataset: ~25K annotated clauses across 30+ types
  **AC**: Cohen's Kappa > 0.85 on annotated data. Class distribution documented.

- [ ] **NER annotation for Indian entities** (8h)
  - BIO tagging for 17 Indian legal entity types
  - Regex pre-annotation for structured entities (GSTIN, PAN, CIN, ₹ amounts)
  - Manual annotation for soft entities (OBLIGATION, PROHIBITION, CONDITION)
  - ~15K annotated sentences
  **AC**: Entity-level annotation complete. Regex patterns have >95% precision.

- [ ] **LLM training data construction** (10h)
  - Generate contract summary pairs (10K — input contract → output summary)
  - Generate risk analysis pairs (15K — clause → risk assessment with Indian law citations)
  - Generate compliance mapping pairs (12K — clause + regulation → compliance analysis)
  - Generate redline pairs (6K — original clause → improved clause + reasoning)
  - Generate Q&A pairs (20K — question → grounded answer)
  - Generate Hindi analysis pairs (5K — clause → Hindi analysis)
  - Quality review: Legal expert validates 500 samples
  **AC**: ~68K training examples total. Expert validation shows <5% error rate.

### 2.2 Model Training
- [ ] **Fine-tune InLegalBERT for NER + Classification** (6h)
  - Multi-task architecture implementation
  - Training loop with gradient accumulation
  - Evaluation pipeline (per-class F1, confusion matrix)
  - Hyperparameter tuning (learning rate, batch size)
  - Model checkpoint saving with best F1
  - Export to ONNX for inference optimization
  **AC**: Clause F1 > 0.85, NER F1 > 0.83, INR detection F1 > 0.92. Training reproducible.

- [ ] **Fine-tune Llama 3.1 8B with QLoRA** (8h)
  - QLoRA training script with Hugging Face TRL
  - Custom data collator for legal instruction format
  - Evaluation on held-out test set
  - Hallucination detection pipeline
  - Merge LoRA weights for deployment
  - Quantize to INT4 for inference
  **AC**: ROUGE-L > 0.45, citation accuracy > 0.90, hallucination < 5%. Model fits on A10G.

- [ ] **Fine-tune embedding model for legal domain** (4h)
  - Contrastive fine-tuning on (clause, regulation) pairs
  - Hard negative mining
  - Evaluation: NDCG@10 for legal retrieval
  **AC**: Retrieval NDCG@10 > 0.80. Hindi queries retrieve relevant English clauses.

### 2.3 Model Serving Infrastructure
- [ ] **TorchServe setup for InLegalBERT** (4h)
  - Custom handler for NER + classification
  - Batch inference support (batch size 32)
  - Health check endpoint
  - Prometheus metrics (latency, throughput, GPU utilization)
  - Docker container with GPU support
  **AC**: <50ms per document inference. Batch of 32 in <500ms.

- [ ] **vLLM setup for Llama 3.1 8B** (4h)
  - Quantized model loading (NF4)
  - PagedAttention configuration
  - Continuous batching
  - Streaming response support
  - Max concurrent requests tuning
  - Docker container with GPU support
  **AC**: <2s time to first token. Streaming works via SSE. Handles 10 concurrent requests.

- [ ] **Embedding service** (2h)
  - FastAPI wrapper around sentence-transformers
  - Batch embedding endpoint
  - CPU inference for small batches, GPU for bulk
  **AC**: <100ms for single embedding. Bulk indexing 1000 clauses in <30s.

- [ ] **Model serving tests** (3h)
  - Load tests: 50 concurrent requests
  - Accuracy regression tests: golden set of 100 examples
  - GPU memory leak detection
  - Graceful degradation when model server is down
  **AC**: No accuracy regression. Memory stable after 1000 requests. Fallback returns 503.

---

## Phase 3: Knowledge Graph & GraphRAG (Week 7-8)
> Indian regulation as a traversable graph.

### 3.1 Neo4j Knowledge Graph
- [ ] **Neo4j schema implementation** (3h)
  - Create constraints and indexes for all node types
  - Implement schema as Cypher scripts
  - Seed script for Indian regulations
  **AC**: Schema deployed. Constraints prevent duplicate nodes. Indexes on common query paths.

- [ ] **Seed Indian regulatory data** (8h)
  - Parse and load DPDPA 2023 (all sections, rules)
  - Parse and load IT Act 2000 (all sections + 2008 amendments)
  - Parse and load Companies Act 2013 (key sections)
  - Parse and load Indian Contract Act 1872 (all sections)
  - Parse and load GST Act (CGST/SGST/IGST + key rules)
  - Parse and load Labour Codes 2020 (4 codes)
  - Parse and load SEBI key regulations
  - Parse and load FEMA key sections
  - Parse and load Arbitration Act 1996
  - State stamp duty rules (top 10 states: MH, KA, TN, DL, TG, GJ, RJ, UP, WB, KL)
  - Relationships: Act → Section → Requirements, Section → Penalty, Section → Amendment
  **AC**: All 10+ regulations loaded with section-level granularity. Graph navigable via Cypher.

- [ ] **Graph population pipeline** (4h)
  - After document analysis: create contract → clause → entity nodes
  - Link clauses to relevant regulation sections
  - Create cross-contract similarity edges
  - Obligation tracking nodes
  - De-duplicate party nodes across contracts
  **AC**: Uploading a contract creates graph nodes. Compliance links auto-created.

### 3.2 Hybrid Retrieval (GraphRAG)
- [ ] **Graph traversal engine** (4h)
  - Query parser: extract entities, regulations, contract types from natural language
  - Cypher query generator for common patterns
  - Multi-hop traversal (contract → clause → regulation → penalty)
  - Compliance gap finder (graph pattern matching)
  **AC**: "Which contracts violate DPDPA?" returns correct results via graph traversal.

- [ ] **Vector search integration** (3h)
  - Qdrant collection setup with proper indexes
  - Clause embedding storage with metadata filters
  - Regulation text embedding storage
  - Hybrid search: vector similarity + graph traversal
  - Re-ranking with cross-encoder
  **AC**: Semantic search + graph traversal combined. Retrieval quality > either alone.

- [ ] **Context assembly for LLM** (3h)
  - Merge graph results + vector results
  - De-duplicate and rank by relevance
  - Format context window with clear source attribution
  - Token budget management (fit within 4096 context)
  **AC**: LLM receives well-structured context. Sources traceable. Under token limit.

- [ ] **GraphRAG tests** (4h)
  - 50 sample queries testing graph traversal
  - 50 sample queries testing hybrid retrieval
  - End-to-end: question → retrieval → LLM → answer with citations
  - Regression test suite for regulatory accuracy
  **AC**: NDCG@10 > 0.78. Citation grounding accuracy > 90%.

---

## Phase 4: Compliance Engine (Week 9-10)
> The money feature. DPDPA, GST, Companies Act compliance checking.

### 4.1 DPDPA 2023 Compliance Module
- [ ] **DPDPA rule engine** (6h)
  - Section 5 (Consent requirements) checker
  - Section 6 (Lawful processing) checker  
  - Section 8 (Data processor obligations) checker
  - Section 9 (Children's data) checker
  - Section 11 (Data principal rights) checker
  - Section 16 (Cross-border transfer) checker
  - Penalty calculation (₹50Cr - ₹250Cr range)
  - Generate DPDPA compliance report
  **AC**: Run against 20 contracts. Compliance findings match expert review >85%.

### 4.2 GST Compliance Module
- [ ] **GST clause validator** (4h)
  - Check for GST applicability clause
  - Validate HSN/SAC code references
  - Check GST rate accuracy (post-GST 2.0 reform: 5% and 18% slabs)
  - Verify reverse charge mechanism clauses
  - Input tax credit provisions check
  - E-invoicing compliance
  **AC**: Detect outdated GST rates. Flag missing GST clauses. Suggest correct HSN codes.

### 4.3 Companies Act Compliance Module
- [ ] **Companies Act checker** (4h)
  - Related party transaction check (Section 188)
  - CSR obligation check (Section 135) for qualifying companies
  - Director responsibility clauses
  - NCLT jurisdiction references
  - Board resolution requirements
  **AC**: Correctly identify related party transactions needing board approval.

### 4.4 Stamp Duty Calculator
- [ ] **State-wise stamp duty engine** (4h)
  - Load stamp duty rules for top 10 states
  - Calculate duty based on contract type + value + state
  - Flag unstamped contracts
  - Recommend e-stamping
  **AC**: ₹45L vendor contract in Maharashtra → calculates correct duty amount.

### 4.5 Cross-Regulation Compliance
- [ ] **Multi-regulation checker** (6h)
  - Run all applicable regulation checks for a contract
  - Priority ranking of violations (critical → high → medium → low)
  - Auto-fix suggestions where possible
  - Compliance score calculation (weighted across regulations)
  - PDF report generation
  **AC**: Single API call checks contract against all regulations. Report is comprehensive.

### 4.6 Compliance Tests
- [ ] **Compliance engine test suite** (6h)
  - 50 contracts with known compliance status (expert-validated)
  - Test each regulation module independently
  - Test cross-regulation interactions
  - False positive rate < 10%, false negative rate < 5% (for critical issues)
  **AC**: Precision > 0.90 for critical findings. Recall > 0.95 for DPDPA violations.

---

## Phase 5: Analysis Features (Week 11-12)
> Risk scoring, redlining, comparison, and summarization.

### 5.1 Risk Scoring Engine
- [ ] **Per-clause risk scoring** (4h)
  - LLM-based risk assessment with Indian law context
  - Rule-based override for known critical patterns (uncapped indemnity, missing TDS)
  - Risk score normalization (0-10 scale)
  - Overall contract risk aggregation (weighted by clause importance)
  **AC**: Risk scores correlate with expert assessment (Spearman > 0.78).

### 5.2 Smart Redlining
- [ ] **AI redline generation** (6h)
  - LLM generates alternative clause language
  - Track changes format (show additions in green, deletions in red)
  - Indian law-grounded reasoning for each suggestion
  - "Accept" / "Reject" / "Modify" workflow
  - Export redlined document as DOCX
  **AC**: Redline suggestions are legally sound. Export preserves formatting.

### 5.3 Contract Comparison
- [ ] **Clause-level diff engine** (4h)
  - Compare two contracts clause by clause
  - Compare contract against Indian template
  - Highlight deviations (favorable/unfavorable/neutral)
  - Side-by-side view
  **AC**: Correctly identify missing clauses, modified clauses, additional clauses.

### 5.4 Summarization
- [ ] **Executive summary generation** (4h)
  - English summary (structured: parties, value, key terms, risks, compliance)
  - Hindi summary generation
  - Key highlights extraction
  - One-page PDF export
  **AC**: Summaries are concise, accurate, and actionable. Hindi output grammatically correct.

### 5.5 Analysis Tests
- [ ] **Analysis feature tests** (4h)
  - Risk scoring against expert-annotated contracts
  - Redline suggestion quality (legal expert review)
  - Comparison accuracy (known differences)
  - Summary ROUGE scores against reference summaries
  **AC**: All analysis features meet quality targets. No hallucinated legal citations.

---

## Phase 6: Frontend — Core Product Screens (Week 13-15)
> Build the screens that make users go "wow."

### 6.1 Dashboard
- [ ] **Dashboard home page** (4h)
  - Stats cards (active contracts, pending review, critical risks, at-risk value)
  - Compliance overview bar chart
  - Recent contracts list
  - Upcoming expirations
  - Responsive layout
  **AC**: Dashboard loads in <1.5s. Data updates in real-time. Mobile-responsive.

### 6.2 Contract Management
- [ ] **Contract list page** (4h)
  - Table view with sorting, filtering, search
  - Grid view toggle (card layout)
  - Filters: status, risk level, contract type, date range, compliance status
  - Bulk actions (download, delete, compliance check)
  - Pagination (cursor-based)
  **AC**: 1000+ contracts render smoothly. Filters work. Search is instant.

- [ ] **Contract upload flow** (3h)
  - Step 1: Upload file (drag-drop or camera)
  - Step 2: Confirm detected metadata (parties, type, state)
  - Step 3: Processing animation with progress
  - Step 4: Redirect to analysis view
  **AC**: Upload to analysis view in <30 seconds for a 20-page PDF.

- [ ] **Contract analysis view** (8h)
  - Split-pane: document viewer (left) + analysis panel (right)
  - Interactive clause highlighting (click clause in document → scroll to analysis)
  - Risk summary with drill-down
  - Extracted parties, dates, values display
  - Clause-level navigation sidebar
  - Tab switching: Risks | Compliance | Redline | Summary | Versions
  **AC**: The "money screen." All analysis visible without page scrolls. Clause clicking works.

### 6.3 Compliance Hub
- [ ] **Compliance dashboard** (4h)
  - Organization-wide compliance status
  - Regulation breakdown (DPDPA, GST, Companies Act...)
  - Non-compliant contracts list with severity
  - Compliance trend over time (improving/declining)
  **AC**: At-a-glance org compliance. Click-through to specific violations.

- [ ] **DPDPA compliance page** (3h)
  - DPDPA-specific compliance dashboard
  - Data processing inventory
  - Consent management status
  - Data principal rights request log
  **AC**: DPDPA compliance officer can audit entire org from one page.

### 6.4 AI Q&A Interface
- [ ] **Chat interface** (6h)
  - Chat input with suggestions (common Indian legal queries)
  - Streaming response display
  - Citation highlighting (click source → view clause/regulation)
  - Multi-document context selector
  - Chat history (sidebar)
  - Hindi input/output toggle
  - "Generate Report" action from answer
  **AC**: Ask "Which contracts violate DPDPA?" → Get grounded answer in <5s.

### 6.5 Template Library
- [ ] **Indian template browser** (3h)
  - Browse templates by category (vendor, employment, NDA, rental, govt, SaaS)
  - Template preview
  - "Compare with template" flow
  - Custom template creation
  **AC**: 50+ Indian templates available. Preview renders correctly. Compare works.

### 6.6 Settings & Billing
- [ ] **Organization settings** (3h)
  - Team management (invite, role assignment)
  - GSTIN, PAN, CIN entry
  - Default jurisdiction + state
  - Notification preferences
  **AC**: Invite team member → they receive email → can join and see contracts.

- [ ] **Billing with Razorpay** (4h)
  - Subscription plan display
  - Razorpay checkout integration (UPI, cards, netbanking)
  - Invoice history
  - Plan upgrade/downgrade
  - Usage metering display
  **AC**: Subscribe via UPI. Invoice generated with GST. Upgrade takes effect immediately.

### 6.7 Frontend Tests
- [ ] **Component unit tests** (6h)
  - All shared components (buttons, inputs, cards, modals)
  - Dashboard data rendering
  - Contract upload flow
  - Auth flow
  **AC**: >80% component coverage. All critical paths tested.

- [ ] **E2E tests with Playwright** (6h)
  - Full flow: signup → upload contract → view analysis → Q&A → download report
  - Auth flow variations (Google, email)
  - Mobile viewport tests
  - Accessibility tests (screen reader, keyboard navigation)
  **AC**: E2E suite runs in CI. All critical flows pass. Accessibility score > 90.

---

## Phase 7: Production Hardening (Week 16-17)
> Make it production-worthy. Not a demo.

### 7.1 Performance Optimization
- [ ] **API performance** (4h)
  - Database query optimization (EXPLAIN ANALYZE on all endpoints)
  - Redis caching for frequently accessed data (templates, regulations)
  - Connection pooling tuning
  - Async I/O everywhere
  **AC**: P95 latency < 300ms for all non-AI endpoints. P99 < 500ms.

- [ ] **Frontend performance** (4h)
  - Code splitting per route
  - Image optimization (next/image)
  - React Server Components for static content
  - Bundle size audit (< 120KB initial)
  - Service worker for offline contract list
  **AC**: Lighthouse score > 90 on all pages. LCP < 1.5s.

### 7.2 Security Hardening
- [ ] **Penetration testing & fixes** (6h)
  - OWASP Top 10 checklist
  - SQL injection testing (even with ORM)
  - XSS testing
  - CSRF testing
  - File upload attack testing
  - JWT manipulation testing
  - Multi-tenant isolation testing
  **AC**: No critical or high vulnerabilities. Penetration test report clean.

- [ ] **Data encryption audit** (3h)
  - Verify TLS 1.3 on all connections
  - Verify PostgreSQL TDE
  - Verify S3/MinIO encryption
  - Verify secrets management (no secrets in code)
  - DPDPA self-compliance audit
  **AC**: All data encrypted at rest and in transit. No plaintext secrets.

### 7.3 Observability
- [ ] **Monitoring stack** (4h)
  - Prometheus metrics from all services
  - Grafana dashboards: API latency, error rates, queue depth, GPU utilization
  - Loki for log aggregation
  - Sentry for error tracking (with user context, but DPDPA-safe)
  - Uptime monitoring (external)
  **AC**: Dashboard shows all key metrics. Alert when error rate > 1%.

- [ ] **Alerting** (2h)
  - PagerDuty/Slack integration
  - Alert rules: API error rate, AI model latency, disk space, queue backlog
  - On-call rotation setup
  **AC**: Alert fires within 2 minutes of threshold breach.

### 7.4 Load Testing
- [ ] **Load test suite** (4h)
  - Locust/k6 load tests
  - 100 concurrent users baseline
  - 500 concurrent users peak
  - AI endpoint saturation testing
  - Database connection pool exhaustion testing
  **AC**: System handles 100 concurrent users with P95 < 500ms. Graceful degradation at 500.

---

## Phase 8: Launch & GTM (Week 18-20)
> Ship it. Get users. Iterate.

### 8.1 Deployment
- [ ] **Production deployment on AWS Mumbai / Azure India** (6h)
  - Kubernetes cluster setup (EKS/AKS)
  - Managed PostgreSQL (RDS/Azure DB)
  - GPU instances for AI models (G5 / A10G)
  - CDN for static assets (CloudFront)
  - DNS + SSL (legalmind.in)
  - Auto-scaling policies
  - Backup strategy (daily DB, weekly full)
  **AC**: Production environment live. All services healthy. Data stays in India.

### 8.2 Launch Content
- [ ] **Landing page** (4h)
  - Hero with value prop
  - Product demo video (15s)
  - Feature grid
  - Pricing (INR)
  - Social proof
  - CTA: "Analyze Your First Contract Free"
  **AC**: Landing page live. Core Web Vitals green. CTA above fold.

- [ ] **Documentation** (4h)
  - API documentation (auto-generated + examples)
  - User guide (with screenshots)
  - FAQ (Indian-specific questions)
  - DPDPA compliance statement
  **AC**: Docs site live at docs.legalmind.in. Complete API reference.

### 8.3 Seed Data & Templates
- [ ] **Indian contract template library** (4h)
  - Vendor service agreement (standard Indian format)
  - Employment contract (compliant with 4 Labour Codes)
  - NDA (Indian jurisdiction, stamp duty aware)
  - SaaS agreement (DPDPA compliant)
  - Rental agreement (state-specific: MH, KA, DL)
  - Government tender response template
  - Freelancer agreement (TDS clause included)
  - MSME supply agreement
  - Shareholder agreement (Companies Act compliant)
  - IP assignment agreement (Indian IT Act aware)
  **AC**: 50+ templates loaded. Each reviewed by legal expert. Category-organized.

---

## Total Effort Summary

| Phase | Duration | Key Deliverable |
|-------|----------|-----------------|
| Phase 0: Foundation | Week 1 | Dev environment, auth, CI/CD, project scaffold |
| Phase 1: Document Processing | Week 2-3 | PDF/DOCX/OCR parsing pipeline |
| Phase 2: AI Models | Week 4-6 | Fine-tuned InLegalBERT + Llama 3.1 for Indian legal |
| Phase 3: Knowledge Graph | Week 7-8 | Neo4j with Indian regulations, GraphRAG |
| Phase 4: Compliance Engine | Week 9-10 | DPDPA, GST, Companies Act compliance checking |
| Phase 5: Analysis Features | Week 11-12 | Risk scoring, redlining, comparison, summarization |
| Phase 6: Frontend | Week 13-15 | Dashboard, contract view, Q&A, templates, billing |
| Phase 7: Production Hardening | Week 16-17 | Performance, security, observability, load testing |
| Phase 8: Launch | Week 18-20 | Deploy, landing page, docs, template library, GTM |

**Total: ~20 weeks (5 months) to production launch**

---

## Quality Gates (Every Phase)

Before moving to the next phase:
1. ✅ All unit tests passing (>80% coverage)
2. ✅ All integration tests passing
3. ✅ No critical/high security vulnerabilities
4. ✅ No ruff/mypy/eslint errors
5. ✅ API documentation updated
6. ✅ Error handling for all edge cases
7. ✅ Structured logging in place
8. ✅ Performance within targets
