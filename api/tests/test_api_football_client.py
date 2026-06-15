import pytest
import respx
from httpx import Response

from app.connectors.api_football_client import ApiFootballClient, ApiFootballError


@respx.mock
def test_get_status_returns_api_football_account_and_quota():
    route = respx.get("https://example.com/status").mock(
        return_value=Response(
            200,
            json={
                "response": {
                    "account": {"email": "ops@example.com"},
                    "subscription": {"plan": "Free", "active": True, "end": "2027-06-03T00:00:00+00:00"},
                    "requests": {"current": 12, "limit_day": 100},
                }
            },
        )
    )
    client = ApiFootballClient(base_url="https://example.com", api_key="secret")

    status = client.get_status()

    assert len(route.calls) == 1
    assert route.calls[0].request.headers["x-apisports-key"] == "secret"
    assert status["configured"] is True
    assert status["account"]["email"] == "ops@example.com"
    assert status["subscription"]["plan"] == "Free"
    assert status["requests"]["limit_day"] == 100


@respx.mock
def test_get_live_fixtures_normalizes_api_football_response():
    route = respx.get("https://example.com/fixtures").mock(
        return_value=Response(
            200,
            json={
                "response": [
                    {
                        "fixture": {
                            "id": 12345,
                            "status": {"short": "2H", "elapsed": 67},
                        },
                        "league": {"name": "FIFA World Cup", "season": 2026},
                        "teams": {
                            "home": {"id": 26, "name": "Argentina"},
                            "away": {"id": 2, "name": "France"},
                        },
                        "goals": {"home": 1, "away": 1},
                    }
                ]
            },
        )
    )
    client = ApiFootballClient(base_url="https://example.com", api_key="secret")

    fixtures = client.get_live_fixtures()

    assert len(route.calls) == 1
    request = route.calls[0].request
    assert request.url.params.get("live") == "all"
    assert request.headers["x-apisports-key"] == "secret"
    assert len(fixtures) == 1
    assert fixtures[0].external_id == "12345"
    assert fixtures[0].competition == "FIFA World Cup"
    assert fixtures[0].season == 2026
    assert fixtures[0].home_team.name == "Argentina"
    assert fixtures[0].away_team.name == "France"
    assert fixtures[0].status == "2H"
    assert fixtures[0].minute == 67
    assert fixtures[0].score.home == 1
    assert fixtures[0].score.away == 1
    assert fixtures[0].source == "api-football"


@respx.mock
def test_get_live_fixtures_raises_when_fixture_id_is_missing():
    respx.get("https://example.com/fixtures").mock(
        return_value=Response(
            200,
            json={
                "response": [
                    {
                        "fixture": {
                            "id": None,
                            "status": {"short": "NS", "elapsed": None},
                        },
                        "league": {"name": "FIFA World Cup", "season": 2026},
                        "teams": {
                            "home": {"id": 26, "name": "Argentina"},
                            "away": {"id": 2, "name": "France"},
                        },
                        "goals": {"home": None, "away": None},
                    }
                ]
            },
        )
    )
    client = ApiFootballClient(base_url="https://example.com", api_key="secret")

    with pytest.raises(ValueError, match="API-Football fixture id is required"):
        client.get_live_fixtures()



def test_get_live_fixtures_returns_empty_list_without_api_key(monkeypatch):
    calls = []

    def fake_get(*args, **kwargs):
        calls.append((args, kwargs))
        raise AssertionError("httpx.get should not be called without an API key")

    monkeypatch.setattr("app.connectors.api_football_client.httpx.get", fake_get)

    client = ApiFootballClient("https://v3.football.api-sports.io", "")

    fixtures = client.get_live_fixtures()

    assert fixtures == []
    assert calls == []


@respx.mock
def test_get_fixture_by_id_normalizes_api_football_response():
    route = respx.get("https://example.com/fixtures").mock(
        return_value=Response(
            200,
            json={
                "response": [
                    {
                        "fixture": {
                            "id": 12345,
                            "status": {"short": "NS", "elapsed": None},
                        },
                        "league": {"name": "FIFA World Cup", "season": 2026},
                        "teams": {
                            "home": {"id": 26, "name": "Argentina"},
                            "away": {"id": 2, "name": "France"},
                        },
                        "goals": {"home": None, "away": None},
                    }
                ]
            },
        )
    )
    client = ApiFootballClient(base_url="https://example.com", api_key="secret")

    fixture = client.get_fixture_by_id("12345")

    assert len(route.calls) == 1
    request = route.calls[0].request
    assert request.url.params.get("id") == "12345"
    assert request.headers["x-apisports-key"] == "secret"
    assert fixture is not None
    assert fixture.external_id == "12345"
    assert fixture.home_team.name == "Argentina"
    assert fixture.away_team.name == "France"


@respx.mock
def test_get_fixture_by_id_returns_none_when_api_football_has_no_match():
    respx.get("https://example.com/fixtures").mock(return_value=Response(200, json={"response": []}))
    client = ApiFootballClient(base_url="https://example.com", api_key="secret")

    assert client.get_fixture_by_id("99999") is None


@respx.mock
def test_get_fixtures_normalizes_real_fixture_list_with_filters():
    route = respx.get("https://example.com/fixtures").mock(
        return_value=Response(
            200,
            json={
                "response": [
                    {
                        "fixture": {
                            "id": 12345,
                            "status": {"short": "NS", "elapsed": None},
                        },
                        "league": {"name": "FIFA World Cup", "season": 2026},
                        "teams": {
                            "home": {"id": 26, "name": "Argentina"},
                            "away": {"id": 2, "name": "France"},
                        },
                        "goals": {"home": None, "away": None},
                    }
                ]
            },
        )
    )
    client = ApiFootballClient(base_url="https://example.com", api_key="secret")

    fixtures = client.get_fixtures(league_id="1", season=2026, date="2026-06-11")

    assert len(route.calls) == 1
    request = route.calls[0].request
    assert request.url.params.get("league") == "1"
    assert request.url.params.get("season") == "2026"
    assert request.url.params.get("date") == "2026-06-11"
    assert fixtures[0].external_id == "12345"
    assert fixtures[0].home_team.name == "Argentina"


@respx.mock
def test_get_fixtures_raises_api_error_when_api_football_returns_errors():
    respx.get("https://example.com/fixtures").mock(
        return_value=Response(
            200,
            json={"errors": {"plan": "Free plans do not have access to this season"}, "response": []},
        )
    )
    client = ApiFootballClient(base_url="https://example.com", api_key="secret")

    with pytest.raises(ApiFootballError, match="Free plans do not have access"):
        client.get_fixtures(league_id="1", season=2026)


@respx.mock
def test_search_leagues_normalizes_api_football_response():
    route = respx.get("https://example.com/leagues").mock(
        return_value=Response(
            200,
            json={
                "response": [
                    {
                        "league": {"id": 1, "name": "FIFA World Cup", "type": "Cup"},
                        "country": {"name": "World"},
                        "seasons": [{"year": 2026}, {"year": 2022}],
                    }
                ]
            },
        )
    )
    client = ApiFootballClient(base_url="https://example.com", api_key="secret")

    leagues = client.search_leagues(search="World Cup", season=2026)

    assert len(route.calls) == 1
    request = route.calls[0].request
    assert request.url.params.get("search") == "World Cup"
    assert request.url.params.get("season") == "2026"
    assert leagues[0].external_id == "1"
    assert leagues[0].name == "FIFA World Cup"
    assert leagues[0].country == "World"
    assert leagues[0].seasons == [2026, 2022]


@respx.mock
def test_get_fixture_statistics_normalizes_api_football_response():
    route = respx.get("https://example.com/fixtures/statistics").mock(
        return_value=Response(
            200,
            json={
                "response": [
                    {
                        "team": {"id": 26, "name": "Argentina"},
                        "statistics": [
                            {"type": "Shots on Goal", "value": 6},
                            {"type": "Total Shots", "value": 14},
                            {"type": "Shots insidebox", "value": 9},
                            {"type": "Ball Possession", "value": "58%"},
                            {"type": "Passes accurate", "value": 511},
                            {"type": "Passes %", "value": "88%"},
                            {"type": "Corner Kicks", "value": 7},
                            {"type": "Fouls", "value": 11},
                        ],
                    },
                    {
                        "team": {"id": 2, "name": "France"},
                        "statistics": [
                            {"type": "Shots on Goal", "value": 4},
                            {"type": "Total Shots", "value": 10},
                            {"type": "Shots insidebox", "value": 5},
                            {"type": "Ball Possession", "value": "42%"},
                            {"type": "Passes accurate", "value": 377},
                            {"type": "Passes %", "value": "81%"},
                            {"type": "Corner Kicks", "value": 3},
                            {"type": "Fouls", "value": 15},
                        ],
                    },
                ]
            },
        )
    )
    client = ApiFootballClient(base_url="https://example.com", api_key="secret")

    statistics = client.get_fixture_statistics("12345")

    assert len(route.calls) == 1
    request = route.calls[0].request
    assert request.url.params.get("fixture") == "12345"
    assert request.headers["x-apisports-key"] == "secret"
    assert len(statistics) == 2
    assert statistics[0].team_name == "Argentina"
    assert statistics[0].shots_on_goal == 6
    assert statistics[0].total_shots == 14
    assert statistics[0].shots_inside_box == 9
    assert statistics[0].possession_pct == 58.0
    assert statistics[0].passes_accurate == 511
    assert statistics[0].pass_accuracy_pct == 88.0
    assert statistics[0].corners == 7
    assert statistics[0].fouls == 11


def test_get_fixture_statistics_returns_empty_list_without_api_key(monkeypatch):
    calls = []

    def fake_get(*args, **kwargs):
        calls.append((args, kwargs))
        raise AssertionError("httpx.get should not be called without an API key")

    monkeypatch.setattr("app.connectors.api_football_client.httpx.get", fake_get)

    client = ApiFootballClient("https://v3.football.api-sports.io", "")

    statistics = client.get_fixture_statistics("12345")

    assert statistics == []
    assert calls == []


@respx.mock
def test_get_recent_team_fixtures_normalizes_completed_fixture_response():
    route = respx.get("https://example.com/fixtures").mock(
        return_value=Response(
            200,
            json={
                "response": [
                    {
                        "fixture": {"id": 111, "date": "2026-05-01T20:00:00+00:00"},
                        "teams": {
                            "home": {"id": 26, "name": "Argentina"},
                            "away": {"id": 2, "name": "France"},
                        },
                        "goals": {"home": 2, "away": 1},
                    }
                ]
            },
        )
    )
    client = ApiFootballClient(base_url="https://example.com", api_key="secret")

    fixtures = client.get_recent_team_fixtures(team_id="26", last=10)

    assert len(route.calls) == 1
    request = route.calls[0].request
    assert request.url.params.get("team") == "26"
    assert request.url.params.get("last") == "10"
    assert fixtures[0].fixture_id == "111"
    assert fixtures[0].home_team_external_id == "26"
    assert fixtures[0].away_team_external_id == "2"
    assert fixtures[0].home_goals == 2
    assert fixtures[0].away_goals == 1
