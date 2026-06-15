from app.agent.match_discovery import MatchDiscovery
from app.schemas.live import LiveFixture, LiveScore, LiveTeam


class FakeDiscoveryClient:
    def get_live_fixtures(self):
        return []

    def get_fixtures(self, league_id: str, season: int, date: str | None = None):
        assert league_id == "1"
        assert season == 2026
        assert date is not None
        return [
            LiveFixture(
                external_id="12345",
                competition="FIFA World Cup",
                season=2026,
                home_team=LiveTeam(external_id="1", name="Argentina"),
                away_team=LiveTeam(external_id="2", name="France"),
                status="NS",
                score=LiveScore(),
            )
        ]

    def get_fixture_statistics(self, fixture_id: str):
        assert fixture_id == "12345"
        return [object(), object()]


class MissingStatsClient(FakeDiscoveryClient):
    def get_fixture_statistics(self, fixture_id: str):
        return []


def test_match_discovery_returns_ready_real_fixture_candidate():
    result = MatchDiscovery(FakeDiscoveryClient(), api_football_configured=True).discover("Find matches today")

    assert result.available
    assert result.matches[0].fixture_id == "12345"
    assert result.matches[0].readiness == "ready"
    assert result.matches[0].missing_data == []
    assert result.matches[0].sources[0].title == "api-football"


def test_match_discovery_uses_explicit_iso_date_from_query():
    result = MatchDiscovery(FakeDiscoveryClient(), api_football_configured=True).discover("Find matches on 2026-06-11")

    assert result.available
    assert result.matches[0].fixture_id == "12345"


def test_match_discovery_marks_partial_when_statistics_missing():
    result = MatchDiscovery(MissingStatsClient(), api_football_configured=True).discover("Find matches today")

    assert result.matches[0].readiness == "partial"
    assert "team statistics" in result.matches[0].missing_data


def test_match_discovery_returns_unavailable_without_api_football():
    result = MatchDiscovery(FakeDiscoveryClient(), api_football_configured=False).discover("Find matches today")

    assert not result.available
    assert result.unavailable_reason == "api_football_unavailable"
    assert result.matches == []
