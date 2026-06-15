from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient

from app.rate_limit import RedisRateLimiter, require_rate_limit


class FakeRedis:
    def __init__(self) -> None:
        self.values: dict[str, int] = {}
        self.expirations: dict[str, int] = {}

    def incr(self, key: str) -> int:
        self.values[key] = self.values.get(key, 0) + 1
        return self.values[key]

    def expire(self, key: str, seconds: int) -> None:
        self.expirations[key] = seconds


class FailingRedis:
    def incr(self, key: str) -> int:
        raise ConnectionError("redis down")


def test_rate_limiter_returns_429_when_limit_is_exceeded():
    redis = FakeRedis()
    app = FastAPI()

    @app.get("/expensive", dependencies=[Depends(require_rate_limit("test-expensive", limit=2, window_seconds=60, redis_client=redis))])
    def expensive() -> dict[str, str]:
        return {"status": "ok"}

    client = TestClient(app)

    assert client.get("/expensive").status_code == 200
    assert client.get("/expensive").status_code == 200
    response = client.get("/expensive")

    assert response.status_code == 429
    assert response.json()["detail"]["error"]["code"] == "rate_limit_exceeded"


def test_rate_limiter_requires_redis_instead_of_silently_allowing_when_unavailable():
    app = FastAPI()

    @app.get(
        "/expensive",
        dependencies=[
            Depends(require_rate_limit("test-expensive", limit=2, window_seconds=60, redis_client=FailingRedis()))
        ],
    )
    def expensive() -> dict[str, str]:
        return {"status": "ok"}

    client = TestClient(app)

    response = client.get("/expensive")

    assert response.status_code == 503
    assert response.json()["detail"]["error"]["code"] == "rate_limiter_unavailable"


def test_rate_limiter_keys_include_user_when_authorization_header_exists():
    redis = FakeRedis()
    limiter = RedisRateLimiter(redis, namespace="test", limit=5, window_seconds=30)
    app = FastAPI()

    @app.get("/expensive", dependencies=[Depends(limiter)])
    def expensive() -> dict[str, str]:
        return {"status": "ok"}

    client = TestClient(app)

    response = client.get("/expensive", headers={"Authorization": "Bearer user-token"})

    assert response.status_code == 200
    assert "rate-limit:test:user:user-token" in redis.values
    assert redis.expirations["rate-limit:test:user:user-token"] == 30
