from fastapi.testclient import TestClient

from app.main import app


def test_get_world_cup_team_registry_returns_flag_urls():
    client = TestClient(app)

    response = client.get("/api/teams/worldcup-2026")

    assert response.status_code == 200
    teams = response.json()["teams"]
    assert len(teams) >= 48
    assert any(team["fifa_code"] == "ARG" and team["flag_url"] == "https://flagcdn.com/ar.svg" for team in teams)
    assert any(team["fifa_code"] == "USA" and team["flag_url"] == "https://flagcdn.com/us.svg" for team in teams)


def test_get_world_cup_team_accepts_team_code():
    client = TestClient(app)

    response = client.get("/api/teams/worldcup-2026/USA")

    assert response.status_code == 200
    assert response.json()["flag_url"] == "https://flagcdn.com/us.svg"
