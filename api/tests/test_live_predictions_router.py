from fastapi.testclient import TestClient

from app.main import app


def test_live_prediction_router_requires_gpt_real_data_prediction():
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
