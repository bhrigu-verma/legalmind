"""LegalMind India — Rate Limiting Middleware (Token Bucket via Redis)."""

import time

from fastapi import Request, status
from fastapi.responses import ORJSONResponse
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.responses import Response

from app.core.redis import get_redis

import structlog

logger = structlog.get_logger()

# Rate limit configuration per subscription tier
RATE_LIMITS: dict[str, tuple[int, int]] = {
    # tier: (requests_per_minute, burst_size)
    "starter": (30, 10),
    "professional": (120, 30),
    "business": (300, 60),
    "enterprise": (1000, 200),
    "default": (30, 10),
}


class RateLimitMiddleware(BaseHTTPMiddleware):
    """Token bucket rate limiting per user/org via Redis."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        # Skip rate limiting for health checks and docs
        if request.url.path in ("/health", "/ready", "/docs", "/openapi.json"):
            return await call_next(request)

        # Extract identity from request (IP-based for unauthenticated)
        client_ip = request.client.host if request.client else "unknown"
        identity = client_ip

        # If there's an auth header, we'll rate limit by org/user later
        # For now, use IP-based rate limiting
        try:
            redis = await get_redis()
            key = f"ratelimit:{identity}"
            rpm, burst = RATE_LIMITS["default"]

            # Simple sliding window counter
            now = time.time()
            window_start = now - 60  # 1-minute window

            pipe = redis.pipeline()
            pipe.zremrangebyscore(key, "-inf", window_start)
            pipe.zadd(key, {str(now): now})
            pipe.zcard(key)
            pipe.expire(key, 120)
            results = await pipe.execute()

            request_count = results[2]

            if request_count > rpm:
                logger.warning("api.rate_limited", identity=identity, count=request_count, limit=rpm)
                return ORJSONResponse(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    content={
                        "error": {
                            "code": "RATE_LIMIT_EXCEEDED",
                            "message": f"Rate limit exceeded. Maximum {rpm} requests per minute.",
                        }
                    },
                    headers={
                        "Retry-After": "60",
                        "X-RateLimit-Limit": str(rpm),
                        "X-RateLimit-Remaining": "0",
                    },
                )

            response = await call_next(request)
            response.headers["X-RateLimit-Limit"] = str(rpm)
            response.headers["X-RateLimit-Remaining"] = str(max(0, rpm - request_count))
            return response

        except Exception:
            # If Redis is down, allow the request through (fail-open)
            logger.warning("ratelimit.redis_error", identity=identity)
            return await call_next(request)
