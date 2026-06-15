import json

from app.schemas.live import LiveFixture, LiveScore, LiveTeam
from app.services.live_score_service import LiveScoreService


class FakeRedis:
    def __init__(self):
        self.values = {}
        self.ttls = {}

    def get(self, key):
        return self.values.get(key)

    def setex(self, key, ttl, value):
        self.values[key] = value
        self.ttls[key] = ttl


class FakeClient:
    def __init__(self):
        self.calls = 0

    def get_live_fixtures(self):
        self.calls += 1
        return [
            LiveFixture(
                external_id="12345",
                competition="FIFA World Cup",
                season=2026,
                home_team=LiveTeam(external_id="26", name="Argentina"),
                away_team=LiveTeam(external_id="2", name="France"),
                status="2H",
                minute=67,
                score=LiveScore(home=1, away=1),
            )
        ]


def test_get_live_matches_uses_cache_after_first_fetch():
    redis = FakeRedis()
    client = FakeClient()
    service = LiveScoreService(api_client=client, redis_client=redis, cache_ttl_seconds=30)

    first = service.get_live_matches()
    second = service.get_live_matches()

    assert client.calls == 1
    assert first == second
    assert redis.ttls["live:matches:all"] == 30
    cached = json.loads(redis.values["live:matches:all"])
    assert cached[0]["home_team"]["name"] == "Argentina"


class FailingRedis:
    def get(self, key):
        raise ConnectionError("redis down")

    def setex(self, key, ttl, value):
        raise AssertionError("setex should not be called")


def test_get_live_matches_falls_back_when_redis_is_unavailable():
    redis = FailingRedis()
    client = FakeClient()
    service = LiveScoreService(api_client=client, redis_client=redis, cache_ttl_seconds=30)

    fixtures = service.get_live_matches()

    assert client.calls == 1
    assert fixtures[0].home_team.name == "Argentina"
