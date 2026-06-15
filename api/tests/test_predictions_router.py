from fastapi.testclient import TestClient

from app.main import app
from app.routers.predictions import (
    get_api_football_client,
    get_gpt_match_prediction_service,
    get_gpt_search_prediction_service,
    get_recent_features_service,
    get_tournament_simulation_service,
)
from app.agent.gpt_search_prediction import GptSearchPredictionMatch, GptSearchPredictionResult
from app.agent.response_models import AgentSource
from app.schemas.fixture_statistics import FixtureTeamStatistics
from app.schemas.gpt_prediction import GptMatchPredictionResponse
from app.schemas.live import LiveFixture, LiveScore, LiveTeam
from app.schemas.auth import PublicUser
from app.security import get_current_user


def test_pre_match_prediction_router_requires_gpt_real_data_prediction():
    app.dependency_overrides.clear()
    client = TestClient(app)

    response = client.post(
        "/api/predictions/pre-match",
        json={
            "home_team": "Argentina",
            "away_team": "France",
            "home_elo": 2040,
            "away_elo": 1995,
            "home_attack_strength": 1.18,
            "away_attack_strength": 1.11,
            "home_defense_strength": 0.86,
            "away_defense_strength": 0.91,
            "neutral_site": True,
            "rest_days_home": 5,
            "rest_days_away": 4,
        },
    )

    assert response.status_code == 503
    assert response.json()["error"]["code"] == "gpt_prediction_unavailable"


def test_live_prediction_router_requires_gpt_real_data_prediction():
    app.dependency_overrides.clear()
    client = TestClient(app)

    response = client.post(
        "/api/predictions/live",
        json={
            "match_id": "fixture-123",
            "minute": 67,
            "score": {"home": 1, "away": 1},
            "pre_match_probabilities": {"home_win": 0.39, "draw": 0.28, "away_win": 0.33},
            "red_cards": {"home": 0, "away": 0},
            "shots_on_target": {"home": 5, "away": 3},
        },
    )

    assert response.status_code == 503
    assert response.json()["error"]["code"] == "gpt_prediction_unavailable"


def test_gpt_match_prediction_router_returns_gpt_prediction_from_real_fixture_context():
    class FakeGptMatchPredictionService:
        def predict_fixture(self, fixture_id: str, db=None):
            assert fixture_id == "12345"
            return GptMatchPredictionResponse(
                fixture=LiveFixture(
                    external_id="12345",
                    competition="FIFA World Cup",
                    season=2026,
                    home_team=LiveTeam(external_id="26", name="Argentina"),
                    away_team=LiveTeam(external_id="2", name="France"),
                    status="NS",
                    minute=None,
                    score=LiveScore(home=None, away=None),
                ),
                statistics=[
                    FixtureTeamStatistics(team_external_id="26", team_name="Argentina", shots_on_goal=6),
                    FixtureTeamStatistics(team_external_id="2", team_name="France", shots_on_goal=4),
                ],
                prediction_text="Argentina has the stronger real-data profile.",
                model="gpt-5",
                sources=["api-football", "openai-responses"],
            )

    app.dependency_overrides.clear()
    app.dependency_overrides[get_gpt_match_prediction_service] = lambda: FakeGptMatchPredictionService()
    client = TestClient(app)

    response = client.post("/api/predictions/gpt-match", json={"fixture_id": "12345"})

    assert response.status_code == 200
    body = response.json()
    assert body["fixture"]["external_id"] == "12345"
    assert body["prediction_text"] == "Argentina has the stronger real-data profile."
    assert body["sources"] == ["api-football", "openai-responses"]

    app.dependency_overrides.clear()


def test_gpt_match_prediction_router_is_rate_limited():
    class FakeGptMatchPredictionService:
        def predict_fixture(self, fixture_id: str, db=None):
            return GptMatchPredictionResponse(
                fixture=LiveFixture(
                    external_id=fixture_id,
                    competition="FIFA World Cup",
                    season=2026,
                    home_team=LiveTeam(external_id="26", name="Argentina"),
                    away_team=LiveTeam(external_id="2", name="France"),
                    status="NS",
                    minute=None,
                    score=LiveScore(home=None, away=None),
                ),
                statistics=[
                    FixtureTeamStatistics(team_external_id="26", team_name="Argentina", shots_on_goal=6),
                    FixtureTeamStatistics(team_external_id="2", team_name="France", shots_on_goal=4),
                ],
                prediction_text="GPT prediction from real fixture context.",
                model="gpt-5",
                sources=["api-football", "openai-responses"],
            )

    app.dependency_overrides.clear()
    app.dependency_overrides[get_gpt_match_prediction_service] = lambda: FakeGptMatchPredictionService()
    client = TestClient(app)

    responses = [client.post("/api/predictions/gpt-match", json={"fixture_id": "12345"}) for _ in range(21)]

    assert responses[-1].status_code == 429
    assert responses[-1].json()["error"]["code"] == "rate_limit_exceeded"

    app.dependency_overrides.clear()


def test_sourced_search_prediction_router_returns_structured_prediction():
    class FakeGptSearchPredictionService:
        def predict(self, query: str):
            assert query == "Predict Argentina vs France"
            return GptSearchPredictionResult(
                match=GptSearchPredictionMatch(
                    home_team="Argentina",
                    away_team="France",
                    competition="FIFA World Cup",
                    kickoff_time=None,
                ),
                confirmed_facts=["Argentina source-backed fact", "France source-backed fact"],
                analysis="Argentina have a small sourced edge.",
                recommendation="Argentina lean",
                confidence="medium",
                risk="Team news can move the line.",
                data_limitations=["No confirmed lineup source"],
                sources=[AgentSource(title="Example preview", url="https://example.com/preview", tier=2)],
            )

    app.dependency_overrides.clear()
    app.dependency_overrides[get_gpt_search_prediction_service] = lambda: FakeGptSearchPredictionService()
    client = TestClient(app)

    response = client.post("/api/predictions/sourced-search", json={"query": "Predict Argentina vs France"})

    assert response.status_code == 200
    body = response.json()
    assert body["available"] is True
    assert body["match"]["home_team"] == "Argentina"
    assert body["recommendation"] == "Argentina lean"
    assert body["sources"][0]["title"] == "Example preview"

    app.dependency_overrides.clear()


def test_sourced_search_prediction_router_returns_unavailable_without_inventing():
    class FakeUnavailableGptSearchPredictionService:
        def predict(self, query: str):
            return GptSearchPredictionResult(
                match=None,
                confirmed_facts=[],
                analysis="No directly relevant sources were found.",
                recommendation=None,
                confidence=None,
                risk=None,
                data_limitations=["Web search returned no relevant match sources"],
                sources=[],
                unavailable_reason="insufficient_sourced_evidence",
            )

    app.dependency_overrides.clear()
    app.dependency_overrides[get_gpt_search_prediction_service] = lambda: FakeUnavailableGptSearchPredictionService()
    client = TestClient(app)

    response = client.post("/api/predictions/sourced-search", json={"query": "Predict unknown match"})

    assert response.status_code == 200
    body = response.json()
    assert body["available"] is False
    assert body["unavailable_reason"] == "insufficient_sourced_evidence"
    assert body["recommendation"] is None

    app.dependency_overrides.clear()


def test_gpt_fixture_options_router_returns_real_api_football_fixtures():
    class FakeApiFootballClient:
        def get_fixtures(self, league_id: str, season: int, date: str | None = None):
            assert league_id == "1"
            assert season == 2026
            assert date == "2026-06-11"
            return [
                LiveFixture(
                    external_id="12345",
                    competition="FIFA World Cup",
                    season=2026,
                    home_team=LiveTeam(external_id="26", name="Argentina"),
                    away_team=LiveTeam(external_id="2", name="France"),
                    status="NS",
                    minute=None,
                    score=LiveScore(home=None, away=None),
                )
            ]

    app.dependency_overrides.clear()
    app.dependency_overrides[get_api_football_client] = lambda: FakeApiFootballClient()
    client = TestClient(app)

    response = client.get(
        "/api/predictions/fixture-options",
        params={"league_id": "1", "season": 2026, "date": "2026-06-11"},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["fixtures"][0]["external_id"] == "12345"
    assert body["fixtures"][0]["home_team"]["name"] == "Argentina"

    app.dependency_overrides.clear()


def test_gpt_fixture_statistics_readiness_router_requires_both_team_statistics(monkeypatch):
    monkeypatch.setattr("app.routers.predictions.settings.api_football_key", "api-football-secret")

    class FakeApiFootballClient:
        def get_fixture_statistics(self, fixture_id: str):
            assert fixture_id == "12345"
            return [
                FixtureTeamStatistics(team_external_id="26", team_name="Argentina", shots_on_goal=6),
                FixtureTeamStatistics(team_external_id="2", team_name="France", shots_on_goal=4),
            ]

    app.dependency_overrides.clear()
    app.dependency_overrides[get_api_football_client] = lambda: FakeApiFootballClient()
    client = TestClient(app)

    response = client.get("/api/predictions/fixture-statistics-readiness", params={"fixture_id": "12345"})

    assert response.status_code == 200
    body = response.json()
    assert body["fixture_id"] == "12345"
    assert body["statistics_ready"] is True
    assert body["team_statistics_count"] == 2
    assert body["required_team_statistics_count"] == 2
    assert body["blockers"] == []
    assert [statistic["team_name"] for statistic in body["statistics"]] == ["Argentina", "France"]

    app.dependency_overrides.clear()


def test_gpt_fixture_statistics_readiness_router_reports_insufficient_real_statistics(monkeypatch):
    monkeypatch.setattr("app.routers.predictions.settings.api_football_key", "api-football-secret")

    class FakeApiFootballClient:
        def get_fixture_statistics(self, fixture_id: str):
            assert fixture_id == "12345"
            return [FixtureTeamStatistics(team_external_id="26", team_name="Argentina", shots_on_goal=6)]

    app.dependency_overrides.clear()
    app.dependency_overrides[get_api_football_client] = lambda: FakeApiFootballClient()
    client = TestClient(app)

    response = client.get("/api/predictions/fixture-statistics-readiness", params={"fixture_id": "12345"})

    assert response.status_code == 200
    body = response.json()
    assert body["statistics_ready"] is False
    assert body["team_statistics_count"] == 1
    assert body["blockers"] == ["API-Football fixture statistics must include both teams"]

    app.dependency_overrides.clear()


def test_gpt_league_options_router_returns_real_api_football_leagues():
    class FakeApiFootballClient:
        def search_leagues(self, search: str, season: int | None = None):
            assert search == "World Cup"
            assert season == 2026
            return [
                {
                    "external_id": "1",
                    "name": "FIFA World Cup",
                    "country": "World",
                    "league_type": "Cup",
                    "seasons": [2026, 2022],
                }
            ]

    app.dependency_overrides.clear()
    app.dependency_overrides[get_api_football_client] = lambda: FakeApiFootballClient()
    client = TestClient(app)

    response = client.get("/api/predictions/league-options", params={"search": "World Cup", "season": 2026})

    assert response.status_code == 200
    body = response.json()
    assert body["leagues"][0]["external_id"] == "1"
    assert body["leagues"][0]["name"] == "FIFA World Cup"

    app.dependency_overrides.clear()


def test_gpt_readiness_router_reports_configuration_without_external_calls(monkeypatch):
    monkeypatch.setattr("app.routers.predictions.settings.api_football_key", "api-football-secret")
    monkeypatch.setattr("app.routers.predictions.settings.openai_api_key", "openai-secret")
    monkeypatch.setattr("app.routers.predictions.settings.tavily_api_key", "tavily-secret")
    monkeypatch.setattr("app.routers.predictions.settings.openai_model", "gpt-5")
    app.dependency_overrides.clear()
    client = TestClient(app)

    response = client.get("/api/predictions/gpt-readiness")

    assert response.status_code == 200
    body = response.json()
    assert body["api_football_key_configured"] is True
    assert body["openai_key_configured"] is True
    assert body["league_search_ready"] is True
    assert body["fixture_statistics_ready"] is True
    assert body["gpt_prediction_ready"] is True
    assert body["sourced_search_prediction_ready"] is True
    assert body["blockers"] == []
    assert body["model"] == "gpt-5"


def test_gpt_readiness_router_treats_sourced_search_as_primary_prediction_without_api_football(monkeypatch):
    monkeypatch.setattr("app.routers.predictions.settings.api_football_key", "")
    monkeypatch.setattr("app.routers.predictions.settings.openai_api_key", "openai-secret")
    monkeypatch.setattr("app.routers.predictions.settings.tavily_api_key", "tavily-secret")
    app.dependency_overrides.clear()
    client = TestClient(app)

    response = client.get("/api/predictions/gpt-readiness")

    assert response.status_code == 200
    body = response.json()
    assert body["api_football_key_configured"] is False
    assert body["openai_key_configured"] is True
    assert body["tavily_key_configured"] is True
    assert body["league_search_ready"] is False
    assert body["fixture_lookup_ready"] is False
    assert body["fixture_statistics_ready"] is False
    assert body["sourced_search_prediction_ready"] is True
    assert body["gpt_prediction_ready"] is True
    assert "API_FOOTBALL_KEY is not configured" not in body["blockers"]
    assert body["blockers"] == []


def test_gpt_readiness_router_blocks_primary_prediction_only_on_openai_or_tavily(monkeypatch):
    monkeypatch.setattr("app.routers.predictions.settings.api_football_key", "")
    monkeypatch.setattr("app.routers.predictions.settings.openai_api_key", "openai-secret")
    monkeypatch.setattr("app.routers.predictions.settings.tavily_api_key", "")
    app.dependency_overrides.clear()
    client = TestClient(app)

    response = client.get("/api/predictions/gpt-readiness")

    assert response.status_code == 200
    body = response.json()
    assert body["sourced_search_prediction_ready"] is False
    assert body["gpt_prediction_ready"] is False
    assert body["blockers"] == ["TAVILY_API_KEY is not configured"]


def test_gpt_match_prediction_service_uses_configured_openai_base_url(monkeypatch):
    monkeypatch.setattr("app.routers.predictions.settings.api_football_key", "api-football-secret")
    monkeypatch.setattr("app.routers.predictions.settings.openai_api_key", "openai-secret")
    monkeypatch.setattr("app.routers.predictions.settings.openai_model", "gpt-5")
    monkeypatch.setattr("app.routers.predictions.settings.openai_base_url", "https://api.wula.mom")

    service = get_gpt_match_prediction_service()

    assert service.gpt_client.base_url == "https://api.wula.mom/v1"


def override_user():
    return PublicUser(id=1, email="fan@example.com", role="user", is_active=True)


def test_recent_features_router_requires_login():
    app.dependency_overrides.clear()
    client = TestClient(app)

    response = client.get("/api/predictions/recent-features", params={"team_id": "26"})

    assert response.status_code == 401
    assert response.json()["error"]["code"] == "not_authenticated"


def test_recent_features_router_returns_team_recent_features_for_logged_in_user():
    class FakeRecentFeaturesService:
        def build_for_team(self, team_id: str, window: int = 10):
            assert team_id == "26"
            assert window == 10
            return {
                "matches_used": 10,
                "avg_goals_for": 2.1,
                "avg_goals_against": 0.8,
                "avg_goal_difference": 1.3,
                "avg_shot_difference": 4.0,
                "avg_shots_inside_box": 8.0,
                "avg_possession_pct": 58.0,
                "avg_pass_accuracy_pct": 86.0,
                "avg_corners": 6.0,
                "avg_fouls": 10.0,
            }

    app.dependency_overrides.clear()
    app.dependency_overrides[get_recent_features_service] = lambda: FakeRecentFeaturesService()
    app.dependency_overrides[get_current_user] = override_user
    client = TestClient(app)

    response = client.get("/api/predictions/recent-features", params={"team_id": "26"})

    assert response.status_code == 200
    body = response.json()
    assert body["matches_used"] == 10
    assert body["avg_goal_difference"] == 1.3
    assert body["avg_shot_difference"] == 4.0

    app.dependency_overrides.clear()


def test_recent_features_router_rejects_oversized_window_before_external_fetch():
    class FakeRecentFeaturesService:
        def build_for_team(self, team_id: str, window: int = 10):
            raise AssertionError("oversized window must be rejected before API-Football fetch")

    app.dependency_overrides.clear()
    app.dependency_overrides[get_recent_features_service] = lambda: FakeRecentFeaturesService()
    app.dependency_overrides[get_current_user] = override_user
    client = TestClient(app)

    response = client.get("/api/predictions/recent-features", params={"team_id": "26", "window": 100})

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "validation_error"

    app.dependency_overrides.clear()


def test_recent_features_router_is_rate_limited_for_logged_in_user():
    class FakeRecentFeaturesService:
        def build_for_team(self, team_id: str, window: int = 10):
            return {
                "matches_used": window,
                "avg_goals_for": 2.1,
                "avg_goals_against": 0.8,
                "avg_goal_difference": 1.3,
                "avg_shot_difference": 4.0,
                "avg_shots_inside_box": 8.0,
                "avg_possession_pct": 58.0,
                "avg_pass_accuracy_pct": 86.0,
                "avg_corners": 6.0,
                "avg_fouls": 10.0,
            }

    app.dependency_overrides.clear()
    app.dependency_overrides[get_recent_features_service] = lambda: FakeRecentFeaturesService()
    app.dependency_overrides[get_current_user] = override_user
    client = TestClient(app)

    responses = [client.get("/api/predictions/recent-features", params={"team_id": "26"}) for _ in range(21)]

    assert responses[-1].status_code == 429
    assert responses[-1].json()["error"]["code"] == "rate_limit_exceeded"

    app.dependency_overrides.clear()


def test_tournament_simulation_router_is_disabled():
    app.dependency_overrides.clear()
    client = TestClient(app)

    response = client.post(
        "/api/predictions/tournament-simulation",
        json={
            "simulations": 200,
            "seed": 11,
            "teams": [
                {
                    "team": "Argentina",
                    "expected_goals_for": 1.8,
                    "expected_goals_against": 0.9,
                    "elo": 2050,
                },
                {
                    "team": "France",
                    "expected_goals_for": 1.7,
                    "expected_goals_against": 1.0,
                    "elo": 2010,
                },
                {
                    "team": "Brazil",
                    "expected_goals_for": 1.6,
                    "expected_goals_against": 1.0,
                    "elo": 2000,
                },
                {
                    "team": "England",
                    "expected_goals_for": 1.4,
                    "expected_goals_against": 1.1,
                    "elo": 1940,
                },
            ],
        },
    )

    assert response.status_code == 410
    assert response.json()["error"]["code"] == "simulation_disabled"

    app.dependency_overrides.clear()


def test_tournament_simulation_router_rejects_unsupported_bracket_size():
    app.dependency_overrides.clear()
    client = TestClient(app)

    response = client.post(
        "/api/predictions/tournament-simulation",
        json={
            "simulations": 200,
            "teams": [
                {
                    "team": f"Team {index}",
                    "expected_goals_for": 1.2,
                    "expected_goals_against": 1.1,
                    "elo": 1800 + index,
                }
                for index in range(5)
            ],
        },
    )

    assert response.status_code == 410
    assert response.json()["error"]["code"] == "simulation_disabled"

    app.dependency_overrides.clear()


def test_tournament_seed_teams_router_returns_openfootball_seed_teams():
    class FakeTournamentSimulationService:
        def list_seed_teams(self):
            return {
                "source": "openfootball",
                "warnings": ["Skipped placeholder teams"],
                "readiness": {
                    "real_team_count": 2,
                    "placeholder_team_count": 2,
                    "required_team_count": 48,
                    "missing_team_count": 46,
                    "is_ready_for_full_worldcup": False,
                },
                "teams": [
                    {
                        "team": "Mexico",
                        "expected_goals_for": 1.35,
                        "expected_goals_against": 1.2,
                        "elo": 1800,
                    },
                    {
                        "team": "South Africa",
                        "expected_goals_for": 1.25,
                        "expected_goals_against": 1.25,
                        "elo": 1760,
                    },
                ],
            }

    app.dependency_overrides.clear()
    app.dependency_overrides[get_tournament_simulation_service] = lambda: FakeTournamentSimulationService()
    client = TestClient(app)

    response = client.get("/api/predictions/tournament-seed-teams")

    assert response.status_code == 200
    body = response.json()
    assert body["source"] == "openfootball"
    assert [team["team"] for team in body["teams"]] == ["Mexico", "South Africa"]
    assert body["readiness"]["is_ready_for_full_worldcup"] is False
    assert body["warnings"]

    app.dependency_overrides.clear()
