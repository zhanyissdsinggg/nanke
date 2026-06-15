from typing import Protocol

from app.schemas.schedule import ScheduleMatch, WorldCupSchedule


class ScheduleClient(Protocol):
    def read_schedule(self) -> WorldCupSchedule:
        pass


class ScheduleService:
    def __init__(self, client: ScheduleClient) -> None:
        self.client = client

    def get_matches_for_date(self, date: str) -> list[ScheduleMatch]:
        schedule = self.client.read_schedule()
        return [match for match in schedule.matches if match.date == date]
