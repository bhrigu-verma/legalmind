# 🏗️ LegalMind India — System Architecture

> Production-grade architecture for an India-focused AI contract intelligence platform. Designed for scale, security, and compliance from day one.

---

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          CLIENT LAYER                                       │
│                                                                             │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────────────────┐│
│  │ Web App (Next.js)│  │ Mobile (React   │  │ API Consumers               ││
│  │ • Dashboard      │  │  Native/PWA)    │  │ • Tally Integration         ││
│  │ • Contract View  │  │ • Quick Review  │  │ • Zoho Integration          ││
│  │ • Compliance Hub │  │ • Notifications │  │ • Webhook Consumers         ││
│  │ • Q&A Interface  │  │ • Camera Upload │  │ • CLI Tool for bulk ops     ││
│  └────────┬────────┘  └────────┬────────┘  └──────────────┬──────────────┘│
│           └─────────────┬──────┴──────────────────────────┘               │
└─────────────────────────┼───────────────────────────────────────────────────┘
                          │ HTTPS / WSS
                          ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                       API GATEWAY & AUTH                                     │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │ Traefik / NGINX (Reverse Proxy + Rate Limiting + SSL Termination)   │  │
│  └──────────────────────────┬───────────────────────────────────────────┘  │
│                              │                                              │
│  ┌──────────────────────────┴───────────────────────────────────────────┐  │
│  │ Auth Service (FastAPI)                                               │  │
│  │ • JWT + Refresh Tokens (RS256)                                       │  │
│  │ • RBAC: owner → admin → reviewer → analyst → viewer                 │  │
│  │ • Org-level multi-tenancy (tenant isolation at DB level)            │  │
│  │ • Aadhaar eKYC verification (via DigiLocker API)                    │  │
│  │ • SSO: Google Workspace, Microsoft Entra (for enterprises)          │  │
│  │ • API key management for integrations                                │  │
│  │ • Rate limiting per tenant (token bucket algorithm)                  │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────┬───────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                     CORE APPLICATION SERVICES (FastAPI)                      │
│                                                                             │
│  ┌──────────────┐ ┌───────────────┐ ┌────────────┐ ┌────────────────────┐ │
│  │ Contract     │ │ Analysis      │ │ Compliance │ │ Query              │ │
│  │ Service      │ │ Service       │ │ Service    │ │ Service            │ │
│  │ ────────     │ │ ────────      │ │ ────────   │ │ ────────           │ │
│  │ • CRUD       │ │ • Clause      │ │ • DPDPA    │ │ • Natural lang Q&A│ │
│  │ • Versioning │ │   extraction  │ │ • GST      │ │ • Multi-doc search│ │
│  │ • Workflow   │ │ • NER         │ │ • Companies│ │ • GraphRAG        │ │
│  │ • Templates  │ │ • Risk scoring│ │   Act      │ │   traversal       │ │
│  │ • Sharing    │ │ • Comparison  │ │ • SEBI     │ │ • Citation-       │ │
│  │ • Audit log  │ │ • Redlining   │ │ • Labour   │ │   grounded        │ │
│  │              │ │ • Summary     │ │ • FEMA     │ │   answers          │ │
│  │              │ │               │ │ • Stamp Act│ │                    │ │
│  └──────┬───────┘ └──────┬────────┘ └─────┬──────┘ └────────┬───────────┘ │
│         └────────────┬───┴────────────────┴──────────────────┘             │
└──────────────────────┼──────────────────────────────────────────────────────┘
                       │
          ┌────────────┼──────────────┐
          ▼            ▼              ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────────────────────────────────┐
│ Task Queue   │ │ Event Bus    │ │  AI / ML Layer                          │
│ (Celery +    │ │ (Redis       │ │                                          │
│  Redis)      │ │  Streams)    │ │  ┌─────────────────────────────────────┐ │
│              │ │              │ │  │ Document Processing Pipeline        │ │
│ • Doc parse  │ │ • Contract   │ │  │ • PDF: PyMuPDF + Camelot (tables)  │ │
│ • AI analysis│ │   events     │ │  │ • DOCX: python-docx                │ │
│ • Batch ops  │ │ • Webhook    │ │  │ • OCR: Tesseract + Bhashini API    │ │
│ • Compliance │ │   delivery   │ │  │   (for Indian language documents)  │ │
│   checks     │ │ • Audit      │ │  │ • Image: Layout detection          │ │
│ • Embedding  │ │   streaming  │ │  │ • Handwritten: Indian script OCR   │ │
│   generation │ │ • Notifs     │ │  └─────────────────────────────────────┘ │
│ • Report gen │ │              │ │                                          │
└──────────────┘ └──────────────┘ │  ┌─────────────────────────────────────┐ │
                                   │  │ NER & Classification Model          │ │
                                   │  │ (Fine-tuned InLegalBERT)            │ │
                                   │  │                                     │ │
                                   │  │ • 30+ Indian clause types           │ │
                                   │  │ • 12 Indian legal entity types      │ │
                                   │  │ • Hindi/English bilingual NER       │ │
                                   │  │ • Cross-reference resolution        │ │
                                   │  │ • Served via TorchServe/Triton      │ │
                                   │  └─────────────────────────────────────┘ │
                                   │                                          │
                                   │  ┌─────────────────────────────────────┐ │
                                   │  │ Legal Analysis Model                │ │
                                   │  │ (Fine-tuned Llama 3.1 8B)          │ │
                                   │  │                                     │ │
                                   │  │ • Contract summarization            │ │
                                   │  │ • Risk narrative generation         │ │
                                   │  │ • Compliance explanations           │ │
                                   │  │ • Redline suggestions               │ │
                                   │  │ • Indian law citation grounding     │ │
                                   │  │ • Hindi output generation           │ │
                                   │  │ • QLoRA fine-tuned, vLLM served     │ │
                                   │  └─────────────────────────────────────┘ │
                                   │                                          │
                                   │  ┌─────────────────────────────────────┐ │
                                   │  │ Embedding Service                   │ │
                                   │  │ (multilingual-e5-large or           │ │
                                   │  │  gte-multilingual-base)             │ │
                                   │  │                                     │ │
                                   │  │ • Hindi + English + regional langs  │ │
                                   │  │ • Legal domain adapted              │ │
                                   │  │ • Batch processing support          │ │
                                   │  └─────────────────────────────────────┘ │
                                   └──────────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                          DATA LAYER                                         │
│                                                                             │
│  ┌───────────────┐  ┌───────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │ PostgreSQL 16  │  │ Neo4j 5.x     │  │ Qdrant       │  │ Redis 7.x   │ │
│  │ (Primary DB)   │  │ (Knowledge    │  │ (Vector DB)  │  │ (Cache +    │ │
│  │                │  │  Graph)        │  │              │  │  Queue)     │ │
│  │ • Contracts    │  │               │  │ • Clause     │  │             │ │
│  │ • Users/Orgs   │  │  Regulation   │  │   embeddings │  │ • Session   │ │
│  │ • Clauses      │  │  ──► Section  │  │ • Doc        │  │   store     │ │
│  │ • Audit logs   │  │  ──► Clause   │  │   embeddings │  │ • Rate      │ │
│  │ • Templates    │  │  ──► Entity   │  │ • Regulation │  │   limits    │ │
│  │ • Versions     │  │  ──► Oblig.   │  │   embeddings │  │ • Task      │ │
│  │ • Compliance   │  │               │  │              │  │   broker    │ │
│  │   reports      │  │ Indian Acts:  │  │ Multilingual │  │ • Pub/Sub   │ │
│  │ • Payments     │  │ • DPDPA       │  │ support:     │  │ • Streams   │ │
│  │ • Subscriptions│  │ • IT Act      │  │ EN + HI +    │  │             │ │
│  │                │  │ • Companies   │  │ regional     │  │             │ │
│  │ Row-Level      │  │   Act         │  │              │  │             │ │
│  │ Security for   │  │ • GST Act     │  │              │  │             │ │
│  │ multi-tenant   │  │ • Contract Act│  │              │  │             │ │
│  │                │  │ • Labour Codes│  │              │  │             │ │
│  │ Encrypted at   │  │ • SEBI Regs   │  │              │  │             │ │
│  │ rest (AES-256) │  │ • FEMA        │  │              │  │             │ │
│  │                │  │ • Stamp Acts  │  │              │  │             │ │
│  │                │  │   (per state) │  │              │  │             │ │
│  └───────────────┘  └───────────────┘  └──────────────┘  └──────────────┘ │
│                                                                             │
│  ┌───────────────┐  ┌─────────────────────────────────────────────────────┐ │
│  │ MinIO / S3    │  │ Monitoring & Observability                          │ │
│  │ (Object Store)│  │                                                     │ │
│  │               │  │ • Prometheus + Grafana (metrics)                    │ │
│  │ • Original    │  │ • Loki (log aggregation)                           │ │
│  │   documents   │  │ • Jaeger (distributed tracing)                     │ │
│  │ • Processed   │  │ • Sentry (error tracking)                          │ │
│  │   artifacts   │  │ • Custom dashboards:                               │ │
│  │ • Model       │  │   - Contracts processed/day                        │ │
│  │   checkpoints │  │   - AI inference latency (p50, p95, p99)           │ │
│  │ • Export PDFs │  │   - Compliance check accuracy                      │ │
│  │               │  │   - User engagement metrics                        │ │
│  └───────────────┘  │   - Revenue/churn tracking                         │ │
│                      └─────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🔐 Security & Compliance Architecture

### DPDPA 2023 Compliance (Self-Compliance)

We must be DPDPA-compliant ourselves — eating our own dogfood.

```
DPDPA Self-Compliance Checklist:
├── Consent Management
│   ├── Clear, specific consent for each data processing purpose
│   ├── Consent notices in all 22 scheduled languages
│   ├── Easy withdrawal mechanism (1-click revoke)
│   └── Consent audit trail (who, when, what, language)
│
├── Data Principal Rights
│   ├── Right to access personal data (API + UI)
│   ├── Right to correction
│   ├── Right to erasure (hard delete, not soft)
│   ├── Right to nominate (for deceased users)
│   └── Grievance redressal mechanism (mandatory)
│
├── Data Fiduciary Obligations
│   ├── Data Protection Officer (DPO) appointed
│   ├── Data Protection Impact Assessment (DPIA)
│   ├── Breach notification to Board within 72 hours
│   ├── Breach notification to affected principals
│   ├── Data retention policy (delete when purpose served)
│   └── Reasonable security safeguards
│
├── Children's Data
│   ├── Verifiable parental consent (if applicable)
│   ├── No behavioral tracking of children
│   └── No targeted advertising to children
│
└── Cross-Border Transfer
    ├── Data stored in India by default
    ├── Cross-border only to non-restricted countries
    └── Contractual safeguards for transfers
```

### Encryption & Data Security

```
Data At Rest:
├── PostgreSQL: Transparent Data Encryption (AES-256)
├── Object Storage: Server-side encryption (AES-256-GCM)
├── Backups: Encrypted with separate key
└── Secrets: HashiCorp Vault / AWS Secrets Manager

Data In Transit:
├── TLS 1.3 everywhere (no exceptions)
├── Certificate pinning for mobile clients
├── mTLS for inter-service communication
└── WebSocket connections over WSS only

Application Security:
├── OWASP Top 10 mitigations
├── SQL injection prevention (parameterized queries, SQLAlchemy ORM)
├── XSS prevention (Content Security Policy headers)
├── CSRF tokens for all state-changing operations
├── Input validation (Pydantic models at every boundary)
├── File upload scanning (ClamAV for malware detection)
└── Dependency vulnerability scanning (Snyk/Dependabot)

Access Control:
├── Row-Level Security (RLS) in PostgreSQL for multi-tenancy
├── Every query scoped to tenant_id (enforced at middleware level)
├── API keys with scoped permissions
├── Session management with secure HttpOnly cookies
└── Brute-force protection (exponential backoff)
```

---

## 📊 Database Schema (PostgreSQL)

```sql
-- Multi-tenant foundation
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    gstin TEXT,                          -- GST Identification Number
    pan TEXT,                            -- PAN number
    cin TEXT,                            -- Corporate Identity Number (Companies Act)
    subscription_tier TEXT NOT NULL DEFAULT 'starter',
    subscription_status TEXT NOT NULL DEFAULT 'active',
    dpdpa_consent_version INTEGER DEFAULT 1,
    data_residency TEXT DEFAULT 'in-mumbai',  -- India data residency
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Row-Level Security
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES organizations(id),
    email TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('owner', 'admin', 'reviewer', 'analyst', 'viewer')),
    preferred_language TEXT DEFAULT 'en',  -- ISO 639-1
    aadhaar_verified BOOLEAN DEFAULT FALSE,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(org_id, email)
);

CREATE TABLE contracts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES organizations(id),
    title TEXT NOT NULL,
    contract_type TEXT NOT NULL,           -- 'vendor_agreement', 'employment', 'nda', 'saas', etc.
    jurisdiction TEXT DEFAULT 'India',
    governing_law TEXT DEFAULT 'Indian Contract Act, 1872',
    state TEXT,                            -- Indian state (for stamp duty calculation)
    language TEXT DEFAULT 'en',
    status TEXT NOT NULL DEFAULT 'uploaded',
    overall_risk_score FLOAT,
    stamp_duty_applicable BOOLEAN DEFAULT TRUE,
    stamp_duty_paid BOOLEAN DEFAULT FALSE,
    stamp_duty_amount DECIMAL(15, 2),
    effective_date DATE,
    expiry_date DATE,
    total_value DECIMAL(15, 2),
    currency TEXT DEFAULT 'INR',
    uploaded_by UUID NOT NULL REFERENCES users(id),
    current_version INTEGER DEFAULT 1,
    graph_node_id TEXT,                    -- Neo4j node reference
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS on contracts
ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;
CREATE POLICY contracts_tenant_isolation ON contracts
    USING (org_id = current_setting('app.current_org_id')::UUID);

CREATE TABLE contract_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    contract_id UUID NOT NULL REFERENCES contracts(id),
    version_number INTEGER NOT NULL,
    file_path TEXT NOT NULL,              -- S3/MinIO path
    file_hash TEXT NOT NULL,              -- SHA-256 for integrity
    file_size_bytes BIGINT NOT NULL,
    mime_type TEXT NOT NULL,
    raw_text TEXT,                        -- Extracted full text
    metadata JSONB DEFAULT '{}',
    created_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(contract_id, version_number)
);

CREATE TABLE clauses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    contract_id UUID NOT NULL REFERENCES contracts(id),
    version_id UUID NOT NULL REFERENCES contract_versions(id),
    section_number TEXT,                  -- "3.2(a)", "Schedule II"
    clause_type TEXT NOT NULL,            -- See Indian clause types below
    text TEXT NOT NULL,
    text_hindi TEXT,                      -- Hindi translation if available
    risk_score FLOAT,
    risk_level TEXT CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
    risk_explanation TEXT,
    position_start INTEGER,              -- Character offset in document
    position_end INTEGER,
    entities JSONB DEFAULT '[]',         -- Extracted entities
    graph_node_id TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE compliance_checks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    contract_id UUID NOT NULL REFERENCES contracts(id),
    regulation TEXT NOT NULL,             -- 'DPDPA_2023', 'IT_ACT_2000', 'GST', etc.
    regulation_section TEXT,              -- 'Section 6', 'Article 28'
    clause_id UUID REFERENCES clauses(id),
    status TEXT NOT NULL CHECK (status IN ('compliant', 'non_compliant', 'partial', 'not_applicable', 'needs_review')),
    severity TEXT CHECK (severity IN ('info', 'warning', 'critical')),
    finding TEXT NOT NULL,
    recommendation TEXT,
    auto_fix_available BOOLEAN DEFAULT FALSE,
    auto_fix_text TEXT,
    checked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES organizations(id),
    user_id UUID REFERENCES users(id),
    action TEXT NOT NULL,                -- 'contract.upload', 'contract.approve', 'clause.edit'
    resource_type TEXT NOT NULL,          -- 'contract', 'clause', 'compliance_check'
    resource_id UUID,
    details JSONB DEFAULT '{}',
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Partitioned by month for performance at scale
CREATE TABLE audit_logs_partitioned (
    LIKE audit_logs INCLUDING ALL
) PARTITION BY RANGE (created_at);

CREATE TABLE contract_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    category TEXT NOT NULL,               -- 'employment', 'vendor', 'nda', 'saas', 'rental'
    jurisdiction TEXT DEFAULT 'India',
    state TEXT,                           -- For state-specific templates
    language TEXT DEFAULT 'en',
    description TEXT,
    template_text TEXT NOT NULL,
    clauses_json JSONB NOT NULL,          -- Pre-parsed clause structure
    applicable_regulations TEXT[] DEFAULT '{}',
    is_public BOOLEAN DEFAULT FALSE,      -- Shared template library
    org_id UUID REFERENCES organizations(id),  -- NULL = system template
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- DPDPA Consent Management (eating our own dogfood)
CREATE TABLE consent_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    purpose TEXT NOT NULL,                -- 'contract_analysis', 'data_storage', 'ai_training'
    consent_given BOOLEAN NOT NULL,
    consent_language TEXT NOT NULL,       -- Language in which consent was shown
    consent_version INTEGER NOT NULL,
    ip_address INET,
    given_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    withdrawn_at TIMESTAMPTZ
);

-- Indian-specific: Stamp duty rules by state
CREATE TABLE stamp_duty_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    state TEXT NOT NULL,                  -- 'Maharashtra', 'Karnataka', etc.
    contract_type TEXT NOT NULL,
    duty_percentage DECIMAL(5, 4),        -- e.g., 0.0100 for 1%
    flat_amount DECIMAL(15, 2),
    max_duty DECIMAL(15, 2),
    effective_from DATE NOT NULL,
    effective_to DATE,
    source_reference TEXT,                -- "Maharashtra Stamp Act, Schedule I, Article 5"
    UNIQUE(state, contract_type, effective_from)
);
```

---

## 🧠 Indian Clause Types (30+ Categories)

Unlike Western-focused systems (25 categories from CUAD), we add India-specific clauses:

```
Standard (shared with global):
├── Indemnification
├── Limitation of Liability
├── Termination
├── Confidentiality / NDA
├── Intellectual Property
├── Force Majeure
├── Warranty
├── Dispute Resolution
├── Non-Compete
├── Assignment
├── Governing Law
├── Payment Terms
├── Representations & Warranties
├── Insurance
├── Audit Rights
├── Service Level Agreement (SLA)
└── Entire Agreement

India-Specific Additions:
├── Stamp Duty & Registration         -- Who bears stamp duty, which state's rates apply
├── GST Clause                         -- GST applicability, HSN/SAC codes, input tax credit
├── TDS (Tax Deducted at Source)       -- Section 194C/194J/194H applicability
├── DPDPA Compliance                   -- Data processing terms per DPDPA 2023
├── Arbitration (Indian Seat)          -- Per Arbitration & Conciliation Act 1996
├── FEMA Compliance                    -- Cross-border payment/investment restrictions
├── Anti-Corruption (PMLA)             -- Prevention of Money Laundering Act compliance
├── Labour Code Compliance             -- Applicable labor codes, PF/ESI contributions
├── RERA Compliance                    -- For real estate contracts
├── SEBI Compliance                    -- For listed entity contracts
├── Related Party Transaction          -- Companies Act Sec 188
├── CSR Obligation                     -- Companies Act Sec 135
├── Digital Signature Clause           -- IT Act 2000 compliance for e-contracts
├── Aadhaar/KYC Requirements           -- Identity verification provisions
└── Jurisdiction (Indian Courts)       -- Specific court/city jurisdiction
```

---

## 🔎 Indian Legal Entity Types (NER)

```
Entity Types for Indian Legal NER:
├── PARTY                    -- Contracting entities (company names, individuals)
├── DATE                     -- Effective dates, deadlines (DD/MM/YYYY format)
├── DURATION                 -- Term lengths, notice periods ("90 days", "3 financial years")
├── MONETARY_VALUE_INR       -- Rupee amounts (₹, Rs., Rupees, lakhs, crores)
├── MONETARY_VALUE_OTHER     -- Foreign currency amounts (USD, EUR)
├── OBLIGATION               -- "shall", "must", "agrees to", "undertakes"
├── PROHIBITION              -- "shall not", "is prohibited from"
├── CONDITION                -- "provided that", "subject to", "notwithstanding"
├── CROSS_REFERENCE          -- "Section 5.2(a)", "Schedule II", "Annexure A"
├── JURISDICTION             -- "Mumbai", "Delhi High Court", "NCLT Bench"
├── DEFINED_TERM             -- Terms in quotes or with initial caps
├── REGULATORY_REFERENCE     -- "Section 135 of Companies Act, 2013"
├── GSTIN                    -- GST Identification Numbers
├── PAN                      -- Permanent Account Numbers
├── CIN                      -- Corporate Identity Numbers
├── AADHAAR                  -- Aadhaar numbers (masked for privacy)
└── INDIAN_ACT_REFERENCE     -- "Indian Contract Act, 1872", "IT Act, 2000"
```

---

## 🔄 Knowledge Graph Schema (Neo4j) — Indian Regulations

```
Nodes:
├── Contract               (id, title, parties, type, state, jurisdiction, value_inr)
├── Clause                 (id, text, type, section_number, risk_score, language)
├── Party                  (id, name, type, gstin, cin, pan, state)
├── Obligation             (id, text, obligor, obligee, deadline, status)
├── IndianAct              (id, name, year, sections_count, ministry)
├── ActSection             (id, act_id, section_number, title, text, penalties)
├── IndianState            (id, name, stamp_duty_rules, labour_rules)
├── RiskFlag               (id, type, severity, description, regulation_ref)
├── Template               (id, name, category, jurisdiction, state)
├── CourtJudgment          (id, case_name, court, date, summary, citation)
└── ComplianceRule         (id, regulation, requirement, penalty, effective_date)

Relationships:
├── Contract -[HAS_CLAUSE]-> Clause
├── Contract -[INVOLVES_PARTY]-> Party
├── Contract -[GOVERNED_BY]-> IndianAct
├── Contract -[JURISDICTION_IN]-> IndianState
├── Clause -[REFERENCES]-> Clause                    (cross-references)
├── Clause -[CREATES_OBLIGATION]-> Obligation
├── Clause -[MUST_COMPLY_WITH]-> ActSection
├── Clause -[VIOLATES]-> ActSection
├── Clause -[HAS_RISK]-> RiskFlag
├── Clause -[SIMILAR_TO]-> Clause                    (across contracts)
├── Clause -[DEVIATES_FROM]-> Template
├── IndianAct -[CONTAINS_SECTION]-> ActSection
├── ActSection -[AMENDED_BY]-> ActSection
├── ActSection -[INTERPRETED_IN]-> CourtJudgment
├── Party -[HAS_OBLIGATION]-> Obligation
├── IndianState -[HAS_STAMP_RULE]-> ComplianceRule
├── ComplianceRule -[DERIVES_FROM]-> ActSection
└── CourtJudgment -[CITES]-> ActSection
```

---

## 🌐 API Design

```
Base URL: https://api.legalmind.in/v1

Authentication:
  Authorization: Bearer <jwt_token>
  X-Org-ID: <org_uuid>                 (for multi-tenant routing)
  Accept-Language: hi-IN | en-IN        (for response language)

=== CONTRACTS ===
POST   /contracts/upload                    Upload new contract (multipart/form-data)
GET    /contracts                            List contracts (paginated, filterable)
GET    /contracts/:id                        Contract details + analysis summary
GET    /contracts/:id/clauses                All extracted clauses
GET    /contracts/:id/clauses/:clauseId      Single clause detail with entities
PATCH  /contracts/:id                        Update contract metadata
DELETE /contracts/:id                        Soft-delete contract
GET    /contracts/:id/versions               Version history
GET    /contracts/:id/diff/:v1/:v2           Clause-level diff between versions
POST   /contracts/:id/approve                Approve contract (RBAC-gated)
POST   /contracts/:id/flag                   Flag for review
POST   /contracts/:id/share                  Generate shareable link (with expiry)
GET    /contracts/:id/download/pdf           Download analysis report as PDF
GET    /contracts/:id/download/docx          Download redlined document

=== ANALYSIS ===
GET    /contracts/:id/risks                  Risk report (clause-by-clause)
POST   /analysis/compliance-check            Check contract against specific regulations
POST   /analysis/compare                     Compare two contracts clause-by-clause
POST   /analysis/redline                     Generate redline suggestions
POST   /analysis/summarize                   Generate executive summary (EN + HI)
POST   /analysis/stamp-duty                  Calculate stamp duty for state

=== COMPLIANCE ===
GET    /compliance/regulations               List all supported Indian regulations
GET    /compliance/contracts/:id             Full compliance report for a contract
POST   /compliance/batch                     Batch compliance check (multiple contracts)
GET    /compliance/dpdpa/audit               DPDPA compliance audit for own org
GET    /compliance/gst/check/:contractId     GST clause validation

=== QUERY (GraphRAG) ===
POST   /query                                Ask questions about contracts (natural language)
POST   /query/multi-doc                      Query across multiple contracts
GET    /query/history                        Previous queries and answers

=== TEMPLATES ===
GET    /templates                            List available Indian contract templates
GET    /templates/:id                        Template details
POST   /templates/:id/compare               Compare contract against template
POST   /templates/custom                     Create custom template for org

=== AUDIT ===
GET    /audit/contracts/:id                  Audit trail for a specific contract
GET    /audit/org                            Organization-wide audit log (paginated)
GET    /audit/users/:id                      User activity log

=== DPDPA (Data Principal Rights) ===
GET    /dpdpa/my-data                        User's own data (data access request)
POST   /dpdpa/correction                     Request data correction
POST   /dpdpa/erasure                        Request data erasure
GET    /dpdpa/consent                        View consent status
POST   /dpdpa/consent/withdraw               Withdraw consent

=== WEBHOOKS ===
POST   /webhooks                             Register webhook endpoint
GET    /webhooks                             List registered webhooks
DELETE /webhooks/:id                         Remove webhook

Webhook Events:
  contract.uploaded, contract.analyzed, contract.approved,
  contract.flagged, compliance.violation_found,
  compliance.report_ready, contract.expiry_approaching
```

---

## 🚀 Tech Stack Summary

| Layer | Technology | Why |
|-------|-----------|-----|
| **Frontend** | Next.js 14 (App Router) + TypeScript + Tailwind CSS + shadcn/ui | SSR for SEO, RSC for performance, type safety |
| **Mobile** | PWA (Progressive Web App) | Mobile-first India, avoid app store friction |
| **API** | FastAPI (Python 3.12) | Async, type-safe, auto-docs, ML ecosystem |
| **Auth** | Custom JWT (RS256) + Aadhaar eKYC | Indian identity infra integration |
| **Primary DB** | PostgreSQL 16 with RLS | Multi-tenant, ACID, proven at scale |
| **Knowledge Graph** | Neo4j 5.x | Regulatory relationships, citation graphs |
| **Vector DB** | Qdrant | Production-grade, filtering, multilingual |
| **Cache/Queue** | Redis 7.x + Celery | Task queue, session, rate limiting |
| **Object Storage** | MinIO (self-hosted) / S3 | Document storage, India data residency |
| **NER Model** | Fine-tuned InLegalBERT | Indian legal domain pre-training |
| **LLM** | Fine-tuned Llama 3.1 8B + vLLM | Cost-effective, self-hosted, no data leaks |
| **Embeddings** | multilingual-e5-large | Hindi + English + regional languages |
| **OCR** | Tesseract + Bhashini API | Indian script recognition |
| **Monitoring** | Prometheus + Grafana + Loki + Sentry | Full observability |
| **CI/CD** | GitHub Actions + Docker | Automated testing and deployment |
| **Infrastructure** | Docker Compose (dev) → Kubernetes (prod) | Scalable, India cloud (AWS Mumbai / Azure India) |
| **Payments** | Razorpay | Indian payment rails (UPI, cards, netbanking) |
