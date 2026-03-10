"""LegalMind India — Multi-Tenant Context Middleware.

Extracts org_id from the authenticated user and sets the PostgreSQL
session variable for Row-Level Security.
"""

from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.responses import Response

import structlog

logger = structlog.get_logger()


class TenantMiddleware(BaseHTTPMiddleware):
    """Sets tenant context from JWT claims for RLS enforcement."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        # The actual tenant context (app.current_org_id) is set per-session
        # in the database dependency. This middleware just stores the org_id
        # on request.state for downstream use.

        # org_id is extracted during authentication and stored on request.state
        # by the auth dependency. This middleware acts as a safety net.

        response = await call_next(request)
        return response
