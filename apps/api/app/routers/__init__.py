"""Routers package."""

from app.routers.admin import router as admin_router
from app.routers.analysis import router as analysis_router
from app.routers.auth import router as auth_router
from app.routers.billing import router as billing_router
from app.routers.compliance import router as compliance_router
from app.routers.contracts import router as contracts_router
from app.routers.health import router as health_router
from app.routers.templates import router as templates_router

__all__ = [
    "admin_router",
    "analysis_router",
    "auth_router",
    "billing_router",
    "compliance_router",
    "contracts_router",
    "health_router",
    "templates_router",
]
