from fastapi.testclient import TestClient

from app.main import app
from app.routers.live import get_live_score_service
from app.schemas.live import LiveFixture, LiveScore, LiveTeam


class FakeLiveScoreService:
    def get_live_matches(self):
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


def test_live_matches_endpoint_returns_live_fixtures():
    app.dependency_overrides[get_live_score_service] = lambda: FakeLiveScoreService()
    client = TestClient(app)

    response = client.get("/api/live/matches")

    app.dependency_overrides.clear()
    assert response.status_code == 200
    body = response.json()
    assert body["matches"][0]["home_team"]["name"] == "Argentina"
    assert body["matches"][0]["score"] == {"home": 1, "away": 1}
