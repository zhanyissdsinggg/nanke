from fastapi.testclient import TestClient

from app.main import app
from app.routers.schedule import get_schedule_service
from app.schemas.schedule import ScheduleMatch


class FakeScheduleService:
    def get_matches_for_date(self, date: str):
        assert date == "2026-06-11"
        return [
            ScheduleMatch(
                stage="Matchday 1",
                date="2026-06-11",
                time="13:00 UTC-6",
                home_team="Mexico",
                away_team="South Africa",
                group_name="Group A",
                venue="Mexico City",
            )
        ]


def test_today_schedule_endpoint_accepts_date_query():
    app.dependency_overrides[get_schedule_service] = lambda: FakeScheduleService()
    client = TestClient(app)

    response = client.get("/api/schedule/worldcup/today?date=2026-06-11")

    app.dependency_overrides.clear()
    assert response.status_code == 200
    assert response.json()["matches"][0]["home_team"] == "Mexico"
