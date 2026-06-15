from app.prediction.features import TeamRecentFeatureSet
from app.schemas.fixture_statistics import FixtureTeamStatistics
from app.schemas.team_fixture import TeamFixture
from app.services.recent_features_service import RecentFeaturesService


class FakeRecentFeaturesClient:
    def __init__(self):
        self.fixture_calls = 0
        self.statistics_calls: list[str] = []

    def get_recent_team_fixtures(self, team_id: str, last: int = 10) -> list[TeamFixture]:
        self.fixture_calls += 1
        assert team_id == "26"
        assert last == 10
        return [
            TeamFixture(
                fixture_id="100",
                home_team_external_id="26",
                home_team_name="Argentina",
                away_team_external_id="2",
                away_team_name="France",
                home_goals=2,
                away_goals=1,
            ),
            TeamFixture(
                fixture_id="101",
                home_team_external_id="3",
                home_team_name="Brazil",
                away_team_external_id="26",
                away_team_name="Argentina",
                home_goals=0,
                away_goals=3,
            ),
        ]

    def get_fixture_statistics(self, fixture_id: str) -> list[FixtureTeamStatistics]:
        self.statistics_calls.append(fixture_id)
        if fixture_id == "100":
            return [
                FixtureTeamStatistics(
                    team_external_id="26",
                    team_name="Argentina",
                    total_shots=14,
                    shots_inside_box=8,
                    possession_pct=57,
                    pass_accuracy_pct=85,
                    corners=6,
                    fouls=10,
                ),
                FixtureTeamStatistics(
                    team_external_id="2",
                    team_name="France",
                    total_shots=9,
                    shots_inside_box=5,
                    possession_pct=43,
                    pass_accuracy_pct=80,
                    corners=3,
                    fouls=13,
                ),
            ]
        return [
            FixtureTeamStatistics(
                team_external_id="3",
                team_name="Brazil",
                total_shots=8,
                shots_inside_box=4,
                possession_pct=48,
                pass_accuracy_pct=79,
                corners=5,
                fouls=12,
            ),
            FixtureTeamStatistics(
                team_external_id="26",
                team_name="Argentina",
                total_shots=16,
                shots_inside_box=10,
                possession_pct=52,
                pass_accuracy_pct=84,
                corners=7,
                fouls=11,
            ),
        ]


def test_recent_features_service_builds_team_features_from_api_football_data():
    client = FakeRecentFeaturesClient()
    service = RecentFeaturesService(client)

    features = service.build_for_team("26")

    assert isinstance(features, TeamRecentFeatureSet)
    assert client.statistics_calls == ["100", "101"]
    assert features.matches_used == 2
    assert features.avg_goals_for == 2.5
    assert features.avg_goals_against == 0.5
    assert features.avg_goal_difference == 2.0
    assert features.avg_shot_difference == 6.5
    assert features.avg_shots_inside_box == 9.0
    assert features.avg_possession_pct == 54.5
    assert features.avg_pass_accuracy_pct == 84.5
    assert features.avg_corners == 6.5
    assert features.avg_fouls == 10.5


class FakeRedis:
    def __init__(self):
        self.values = {}
        self.ttls = {}

    def get(self, key):
        return self.values.get(key)

    def setex(self, key, ttl, value):
        self.values[key] = value
        self.ttls[key] = ttl


def test_recent_features_service_uses_cache_after_first_fetch():
    redis = FakeRedis()
    client = FakeRecentFeaturesClient()
    service = RecentFeaturesService(client, redis_client=redis, cache_ttl_seconds=300)

    first = service.build_for_team("26", window=10)
    second = service.build_for_team("26", window=10)

    assert first == second
    assert client.fixture_calls == 1
    assert client.statistics_calls == ["100", "101"]
    assert redis.ttls["recent-features:team:26:window:10"] == 300
