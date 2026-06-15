import json
from typing import Protocol

from app.schemas.live import LiveFixture


class LiveFixturesClient(Protocol):
    def get_live_fixtures(self) -> list[LiveFixture]:
        pass


class RedisLike(Protocol):
    def get(self, key: str):
        pass

    def setex(self, key: str, ttl: int, value: str):
        pass


class LiveScoreService:
    def __init__(self, api_client: LiveFixturesClient, redis_client: RedisLike, cache_ttl_seconds: int = 30) -> None:
        self.api_client = api_client
        self.redis_client = redis_client
        self.cache_ttl_seconds = cache_ttl_seconds

    def get_live_matches(self) -> list[LiveFixture]:
        cache_key = "live:matches:all"
        try:
            cached = self.redis_client.get(cache_key)
        except Exception:
            cached = None

        if cached:
            if isinstance(cached, bytes):
                cached = cached.decode("utf-8")
            return [LiveFixture.model_validate(item) for item in json.loads(cached)]

        fixtures = self.api_client.get_live_fixtures()
        try:
            self.redis_client.setex(
                cache_key,
                self.cache_ttl_seconds,
                json.dumps([fixture.model_dump() for fixture in fixtures]),
            )
        except Exception:
            pass
        return fixtures
