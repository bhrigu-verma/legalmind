<div align="center">

# ⚖️ LegalMind India

**AI-powered legal intelligence platform for Indian businesses**

[![CI](https://github.com/legalmind/legalmind-india/actions/workflows/ci.yml/badge.svg)](https://github.com/legalmind/legalmind-india/actions)
[![Python 3.11](https://img.shields.io/badge/python-3.11-blue.svg)](https://python.org)
[![Next.js 14](https://img.shields.io/badge/Next.js-14-black.svg)](https://nextjs.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![DPDPA Compliant](https://img.shields.io/badge/DPDPA_2023-Compliant-orange.svg)](#compliance)

*Analyze contracts, check compliance with 10+ Indian regulations, calculate stamp duty, and get AI-powered legal insights — all in minutes.*

</div>

---

## 🎯 What is LegalMind?

LegalMind India is a full-stack SaaS platform that brings AI to Indian legal workflows. Upload any contract (PDF, DOCX, or TXT), and LegalMind will:

- **Extract & classify 32 clause types** (including 15 India-specific like stamp duty, GST, DPDPA compliance)
- **Score risks** with clause-level granularity and actionable explanations
- **Check compliance** against DPDPA 2023, Companies Act, GST Act, FEMA, SEBI, and more
- **Calculate stamp duty** for all 28 states and 8 UTs
- **Answer questions** about your contracts in English or Hindi (and 6 more Indian languages)
- **Generate redlines** and suggested amendments

Built for **law firms, corporate legal teams, compliance officers, and startups** operating in India.

---

## 🏗️ Architecture

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Next.js    │────▶│   FastAPI    │────▶│  PostgreSQL  │
│   Frontend   │     │   Backend    │     │  (+ RLS)     │
└──────────────┘     └──────┬───────┘     └──────────────┘
                            │
              ┌─────────────┼─────────────┐
              ▼             ▼             ▼
        ┌──────────┐ ┌──────────┐ ┌──────────┐
        │  Redis   │ │  MinIO   │ │  Qdrant  │
        │  Cache   │ │  Storage │ │  Vectors │
        └──────────┘ └──────────┘ └──────────┘
              │
              ▼
        ┌──────────┐     ┌──────────┐
        │  Celery  │────▶│  Neo4j   │
        │  Worker  │     │  Graph   │
        └──────────┘     └──────────┘
```

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | Next.js 14, TypeScript, Tailwind, shadcn/ui | Dashboard, contract views, analysis UI |
| **API** | FastAPI, SQLAlchemy 2.0 async, Pydantic v2 | REST API with JWT auth, RBAC |
| **Database** | PostgreSQL 16 with Row-Level Security | Multi-tenant data isolation |
| **Cache/Queue** | Redis 7 | Rate limiting, caching, Celery broker |
| **Storage** | MinIO (S3-compatible) | Document storage with tenant scoping |
| **Vector DB** | Qdrant | Semantic search over contract clauses |
| **Graph DB** | Neo4j 5.x | Legal knowledge graph |
| **AI/ML** | Groq (free), Gemini (free), HuggingFace | LLM analysis, embeddings |
| **Workers** | Celery | Async document processing, OCR, analysis |

---

## ✨ Features

### AI Analysis
- **Clause Extraction** — Identifies 32 clause types using Groq LLM (Llama 3.1 8B)
- **Risk Scoring** — Per-clause risk assessment with natural language explanations
- **Contract Summarization** — Executive summaries with key terms highlighted
- **Redline Generation** — AI-suggested amendments for risky clauses
- **Q&A in 8 languages** — Ask questions about contracts in English, Hindi, Tamil, Telugu, Bengali, Marathi, Gujarati, Kannada

### Indian Compliance
- **DPDPA 2023** — Data protection compliance checking
- **Companies Act 2013** — Corporate governance requirements
- **GST Act** — Tax clause validation
- **Indian Contract Act 1872** — Enforceability analysis
- **FEMA** — Foreign exchange compliance
- **SEBI Regulations** — Securities compliance
- **Labour Codes 2020** — Employment law checks
- **State Stamp Acts** — Stamp duty calculator for all states

### Platform
- **Multi-tenant** — Organization-scoped data with PostgreSQL RLS
- **RBAC** — 5 roles: Owner, Admin, Reviewer, Analyst, Viewer
- **Document Processing** — PDF (PyMuPDF), DOCX, OCR (Tesseract with Indian language packs)
- **Razorpay Integration** — INR billing with test mode
- **4-tier Pricing** — Starter (free), Professional, Business, Enterprise

---

## 🚀 Quick Start

### Prerequisites

- **Docker & Docker Compose** (recommended)
- OR: Python 3.11+, Node.js 20+, PostgreSQL 16, Redis 7

### 1. Clone & Configure

```bash
git clone https://github.com/your-username/legalmind-india.git
cd legalmind-india

# Copy environment variables
cp .env.example .env
```

### 2. Get Free API Keys

Open `.env` and fill in these **free** API keys:

| Service | How to Get | Required? |
|---------|-----------|-----------|
| **Groq API** | [console.groq.com](https://console.groq.com) — sign up, create key | ✅ Yes |
| **Google Gemini** | [aistudio.google.com](https://aistudio.google.com) — get API key | Optional (backup LLM) |
| **HuggingFace** | [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens) — create token | Optional (embeddings) |
| **Razorpay** | [razorpay.com](https://razorpay.com) — test mode keys (no CC) | Optional (billing) |
| **Resend** | [resend.com](https://resend.com) — 100 emails/day free | Optional (emails) |
| **Sentry** | [sentry.io](https://sentry.io) — free tier | Optional (error tracking) |

> 💡 **Only Groq API key is required to run.** Everything else has fallbacks or is optional.

### 3. Start with Docker (Recommended)

```bash
# Start everything
make docker-up

# Or manually:
docker compose up --build -d
```

This starts: PostgreSQL, Redis, MinIO, Qdrant, Neo4j, API, Celery Worker, and Frontend.

- **Frontend:** http://localhost:3000
- **API Docs:** http://localhost:8000/docs
- **MinIO Console:** http://localhost:9001

### 4. OR: Local Development

```bash
# Install dependencies
make setup

# Start infrastructure
make dev-infra

# In separate terminals:
make dev-api      # FastAPI on :8000
make dev-web      # Next.js on :3000
make dev-worker   # Celery worker
```

### 5. Run Migrations

```bash
make migrate
```

### 6. Create Your Account

Open http://localhost:3000 and sign up. The first user becomes the organization owner.

---

## 📁 Project Structure

```
legalmind/
├── apps/
│   ├── api/                    # FastAPI backend
│   │   ├── app/
│   │   │   ├── core/           # Config, DB, security, Redis, MinIO, Neo4j, Qdrant
│   │   │   ├── middleware/     # Auth, rate limit, audit, error handling, tenant
│   │   │   ├── models/         # SQLAlchemy models (10 models)
│   │   │   ├── schemas/        # Pydantic schemas (7 modules)
│   │   │   ├── repositories/   # Data access layer (7 repos)
│   │   │   ├── services/       # Business logic (7 services)
│   │   │   ├── routers/        # API endpoints (8 routers)
│   │   │   ├── tasks/          # Celery async tasks
│   │   │   ├── config.py       # Pydantic Settings
│   │   │   └── main.py         # App factory
│   │   ├── migrations/         # Alembic
│   │   ├── tests/              # Pytest tests
│   │   ├── Dockerfile
│   │   └── pyproject.toml
│   └── web/                    # Next.js frontend
│       ├── src/
│       │   ├── app/            # Pages (auth, dashboard, contracts, etc.)
│       │   ├── components/     # UI components (shadcn-style)
│       │   └── lib/            # API client, store, utils
│       ├── Dockerfile
│       └── package.json
├── docker-compose.yml
├── Makefile
├── .env.example
├── .gitignore
└── .github/workflows/ci.yml
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/auth/signup` | Create account + organization |
| `POST` | `/api/v1/auth/login` | Login (returns JWT) |
| `GET` | `/api/v1/auth/me` | Current user profile |
| `POST` | `/api/v1/contracts/upload` | Upload contract (PDF/DOCX/TXT) |
| `GET` | `/api/v1/contracts` | List contracts (paginated) |
| `GET` | `/api/v1/contracts/:id` | Contract details |
| `POST` | `/api/v1/analysis/:id/analyze` | Run AI analysis |
| `GET` | `/api/v1/analysis/:id/risk-report` | Risk report |
| `POST` | `/api/v1/analysis/:id/summarize` | Generate summary |
| `POST` | `/api/v1/analysis/query` | AI Q&A (multilingual) |
| `POST` | `/api/v1/compliance/:id/check` | Compliance check |
| `POST` | `/api/v1/compliance/stamp-duty` | Calculate stamp duty |
| `GET` | `/api/v1/templates` | List templates |
| `GET` | `/api/v1/billing/plans` | Subscription plans |

Full interactive docs available at `/docs` (Swagger) or `/redoc`.

---

## 🧪 Testing

```bash
# Run all tests
make test

# With coverage
make test-cov

# Specific test file
cd apps/api && pytest tests/test_api.py -v
```

---

## 📋 Available Make Commands

```bash
make help           # Show all commands
make setup          # Install all dependencies
make dev-infra      # Start Docker infrastructure
make dev-api        # Run API server (dev)
make dev-web        # Run frontend (dev)
make dev-worker     # Run Celery worker
make migrate        # Run DB migrations
make test           # Run tests
make lint           # Run linters
make format         # Format code
make docker-up      # Start everything with Docker
make docker-down    # Stop Docker services
make clean          # Clean build artifacts
```

---

## 🔐 Environment Variables

See [`.env.example`](.env.example) for the full list. Key variables:

| Variable | Required | Description |
|----------|----------|-------------|
| `SECRET_KEY` | ✅ | JWT signing key (generate with `openssl rand -hex 32`) |
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `REDIS_URL` | ✅ | Redis connection string |
| `GROQ_API_KEY` | ✅ | Groq API key ([free](https://console.groq.com)) |
| `MINIO_ACCESS_KEY` | ✅ | MinIO access key |
| `MINIO_SECRET_KEY` | ✅ | MinIO secret key |
| `GOOGLE_GEMINI_API_KEY` | Optional | Google Gemini key |
| `RAZORPAY_KEY_ID` | Optional | Razorpay test key |
| `SENTRY_DSN` | Optional | Sentry error tracking |

---

## 🇮🇳 Indian Law Coverage

| Regulation | Coverage |
|-----------|----------|
| DPDPA 2023 | Data protection, consent, processing grounds, data fiduciary obligations |
| Indian Contract Act 1872 | Offer, acceptance, consideration, competency, free consent, void agreements |
| Companies Act 2013 | Board resolutions, related party transactions, CSR, annual compliance |
| GST Act | Invoice requirements, reverse charge, input tax credit, place of supply |
| SEBI Regulations | Insider trading, listing obligations, takeover code |
| Labour Codes 2020 | Wages, social security, industrial relations, OSH |
| FEMA | Foreign investment, ECB, LRS, FEMA compliance |
| Arbitration Act 1996 | Arbitration clauses, seat vs venue, ad hoc vs institutional |
| State Stamp Acts | Stamp duty rates for 28 states + 8 UTs across contract types |
| IT Act 2000 | Electronic contracts, digital signatures |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

MIT License. See [LICENSE](LICENSE) for details.

---

<div align="center">

**Built with ❤️ for the Indian legal ecosystem**

[Report Bug](https://github.com/legalmind/legalmind-india/issues) · [Request Feature](https://github.com/legalmind/legalmind-india/issues) · [Documentation](https://docs.legalmind.in)

</div>
