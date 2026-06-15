from app.schemas.schedule import ScheduleMatch, WorldCupSchedule
from app.services.schedule_service import ScheduleService


class FakeOpenFootballClient:
    def read_schedule(self):
        return WorldCupSchedule(
            name="World Cup 2026",
            matches=[
                ScheduleMatch(
                    stage="Matchday 1",
                    date="2026-06-11",
                    time="13:00 UTC-6",
                    home_team="Mexico",
                    away_team="South Africa",
                    group_name="Group A",
                    venue="Mexico City",
                ),
                ScheduleMatch(
                    stage="Final",
                    date="2026-07-19",
                    time="15:00 UTC-4",
                    home_team="W101",
                    away_team="W102",
                    venue="New York/New Jersey (East Rutherford)",
                ),
            ],
        )


def test_get_matches_for_date_filters_schedule():
    service = ScheduleService(FakeOpenFootballClient())

    matches = service.get_matches_for_date("2026-06-11")

    assert len(matches) == 1
    assert matches[0].home_team == "Mexico"
