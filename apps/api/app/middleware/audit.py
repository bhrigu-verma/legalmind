"""LegalMind India — Audit Logging Middleware.

Logs all state-changing API calls to the audit_logs table asynchronously.
"""

import json
from uuid import UUID

from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.responses import Response

import structlog

logger = structlog.get_logger()

# HTTP methods that represent state changes
AUDITABLE_METHODS = {"POST", "PUT", "PATCH", "DELETE"}

# Paths to exclude from audit logging
AUDIT_EXCLUDED_PATHS = frozenset({
    "/health",
    "/ready",
    "/docs",
    "/openapi.json",
    "/api/v1/auth/login",
    "/api/v1/auth/refresh",
})


class AuditMiddleware(BaseHTTPMiddleware):
    """Captures state-changing requests for audit trail."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        # Skip non-auditable requests
        if request.method not in AUDITABLE_METHODS:
            return await call_next(request)

        if request.url.path in AUDIT_EXCLUDED_PATHS:
            return await call_next(request)

        response = await call_next(request)

        # Only audit successful state changes
        if 200 <= response.status_code < 300:
            try:
                # Extract user info from request state (set by auth middleware)
                user_id = getattr(request.state, "user_id", None)
                org_id = getattr(request.state, "org_id", None)

                # Determine action from method + path
                action = _derive_action(request.method, request.url.path)

                logger.info(
                    "audit.event",
                    action=action,
                    user_id=str(user_id) if user_id else None,
                    org_id=str(org_id) if org_id else None,
                    method=request.method,
                    path=request.url.path,
                    status_code=response.status_code,
                    client_ip=request.client.host if request.client else None,
                    user_agent=request.headers.get("user-agent", ""),
                )
            except Exception:
                # Never let audit logging break the response
                logger.exception("audit.logging_error")

        return response


def _derive_action(method: str, path: str) -> str:
    """Derive a human-readable action from HTTP method and path.

    Examples:
        POST /api/v1/contracts/upload → contract.upload
        DELETE /api/v1/contracts/123 → contract.delete
        PATCH /api/v1/contracts/123 → contract.update
    """
    # Strip version prefix
    clean_path = path.replace("/api/v1/", "").strip("/")
    parts = clean_path.split("/")

    resource = parts[0] if parts else "unknown"
    # Singularize common resources
    if resource.endswith("s") and resource not in ("analysis",):
        resource = resource[:-1]

    action_map = {
        "POST": "create",
        "PUT": "update",
        "PATCH": "update",
        "DELETE": "delete",
    }

    action_verb = action_map.get(method, method.lower())

    # Check for specific sub-actions
    if len(parts) > 1 and parts[-1] in ("upload", "approve", "flag", "share"):
        action_verb = parts[-1]

    return f"{resource}.{action_verb}"
