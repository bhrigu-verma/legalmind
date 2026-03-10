.PHONY: help dev dev-infra api web test lint format migrate clean docker-up docker-down

# ─── Variables ───────────────────────────────────────────
PYTHON := python3.11
API_DIR := apps/api
WEB_DIR := apps/web

help: ## Show this help message
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

# ─── Development ─────────────────────────────────────────
dev-infra: ## Start infrastructure services (Postgres, Redis, MinIO, Qdrant, Neo4j)
	docker compose up -d postgres redis minio qdrant neo4j

dev-api: ## Run API server in development mode
	cd $(API_DIR) && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

dev-web: ## Run frontend in development mode
	cd $(WEB_DIR) && npm run dev

dev-worker: ## Run Celery worker
	cd $(API_DIR) && celery -A app.core.celery_app worker --loglevel=info -Q default,documents,analysis,compliance

dev: dev-infra ## Start all dev services (run in separate terminals: make dev-api, make dev-web, make dev-worker)
	@echo "Infrastructure started. Run these in separate terminals:"
	@echo "  make dev-api    - FastAPI server"
	@echo "  make dev-web    - Next.js frontend"
	@echo "  make dev-worker - Celery worker"

# ─── Database ────────────────────────────────────────────
migrate: ## Run database migrations
	cd $(API_DIR) && alembic upgrade head

migrate-new: ## Create a new migration (usage: make migrate-new MSG="add users table")
	cd $(API_DIR) && alembic revision --autogenerate -m "$(MSG)"

migrate-down: ## Rollback last migration
	cd $(API_DIR) && alembic downgrade -1

# ─── Testing ─────────────────────────────────────────────
test: ## Run all tests
	cd $(API_DIR) && pytest -v --tb=short

test-cov: ## Run tests with coverage
	cd $(API_DIR) && pytest --cov=app --cov-report=term-missing --cov-report=html

test-watch: ## Run tests in watch mode
	cd $(API_DIR) && pytest-watch

# ─── Code Quality ────────────────────────────────────────
lint: ## Run linters
	cd $(API_DIR) && ruff check app/ tests/
	cd $(WEB_DIR) && npm run lint 2>/dev/null || true

format: ## Format code
	cd $(API_DIR) && ruff format app/ tests/
	cd $(API_DIR) && ruff check --fix app/ tests/

type-check: ## Run type checking
	cd $(API_DIR) && mypy app/
	cd $(WEB_DIR) && npx tsc --noEmit

# ─── Docker ──────────────────────────────────────────────
docker-up: ## Start all services with Docker Compose
	docker compose up --build -d

docker-down: ## Stop all Docker services
	docker compose down

docker-logs: ## View Docker logs
	docker compose logs -f

docker-clean: ## Remove all Docker data (⚠️ destructive)
	docker compose down -v --remove-orphans
	docker system prune -f

# ─── Setup ───────────────────────────────────────────────
setup-api: ## Set up API development environment
	cd $(API_DIR) && pip install -e ".[dev]"

setup-web: ## Set up frontend development environment
	cd $(WEB_DIR) && npm install

setup: setup-api setup-web ## Set up entire development environment
	@echo "✅ Setup complete! Copy .env.example to .env and fill in the values."

# ─── Utilities ───────────────────────────────────────────
clean: ## Clean build artifacts
	find . -type d -name __pycache__ -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name .pytest_cache -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name .mypy_cache -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name .ruff_cache -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name node_modules -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name .next -exec rm -rf {} + 2>/dev/null || true
	rm -rf $(API_DIR)/htmlcov $(API_DIR)/.coverage

seed: ## Seed database with sample data
	cd $(API_DIR) && $(PYTHON) -c "print('Run: python -m app.scripts.seed')"

logs-api: ## Tail API logs
	docker compose logs -f api

logs-worker: ## Tail Celery worker logs
	docker compose logs -f celery-worker
