from __future__ import annotations

from typing import Protocol

from fastapi import Depends, HTTPException, Request, status
from redis import Redis

from app.config import settings


class RedisCounter(Protocol):
    def get(self, key: str): ...

    def incr(self, key: str) -> int: ...

    def expire(self, key: str, seconds: int) -> object: ...

    def delete(self, key: str) -> object: ...


class MemoryRateLimitCounter:
    def __init__(self) -> None:
        self.values: dict[str, int] = {}
        self.expirations: dict[str, int] = {}

    def incr(self, key: str) -> int:
        self.values[key] = self.values.get(key, 0) + 1
        return self.values[key]

    def get(self, key: str):
        return self.values.get(key)

    def expire(self, key: str, seconds: int) -> None:
        self.expirations[key] = seconds

    def delete(self, key: str) -> None:
        self.values.pop(key, None)


_test_counter = MemoryRateLimitCounter()


def get_rate_limit_redis() -> RedisCounter:
    if settings.redis_url == "memory://test":
        return _test_counter
    return Redis.from_url(settings.redis_url)


class RedisRateLimiter:
    def __init__(
        self,
        redis_client: RedisCounter,
        namespace: str,
        limit: int,
        window_seconds: int,
    ) -> None:
        self.redis_client = redis_client
        self.namespace = namespace
        self.limit = limit
        self.window_seconds = window_seconds

    def __call__(self, request: Request) -> None:
        key = self._key_for_request(request)
        try:
            count = int(self.redis_client.incr(key))
            if count == 1:
                self.redis_client.expire(key, self.window_seconds)
        except Exception as exc:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail={
                    "error": {
                        "code": "rate_limiter_unavailable",
                        "message": "Rate limiter is unavailable",
                    }
                },
            ) from exc

        if count > self.limit:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail={
                    "error": {
                        "code": "rate_limit_exceeded",
                        "message": "Rate limit exceeded",
                    }
                },
            )

    def _key_for_request(self, request: Request) -> str:
        authorization = request.headers.get("authorization")
        if authorization and authorization.lower().startswith("bearer "):
            subject = f"user:{authorization.split(' ', 1)[1].strip()}"
        else:
            host = request.client.host if request.client else "unknown"
            subject = f"ip:{host}"
        return f"rate-limit:{self.namespace}:{subject}"


def require_rate_limit(
    namespace: str,
    limit: int,
    window_seconds: int,
    redis_client: RedisCounter | None = None,
):
    def dependency(
        request: Request,
        resolved_redis_client: RedisCounter = Depends(get_rate_limit_redis),
    ) -> None:
        RedisRateLimiter(
            redis_client=redis_client or resolved_redis_client,
            namespace=namespace,
            limit=limit,
            window_seconds=window_seconds,
        )(request)

    return dependency
