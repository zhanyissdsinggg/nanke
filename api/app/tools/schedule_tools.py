from datetime import date as date_type

from app.services.schedule_service import ScheduleService


class ScheduleTools:
    def __init__(self, schedule_service: ScheduleService) -> None:
        self.schedule_service = schedule_service

    def get_today_schedule(self, date: str | None = None):
        target_date = date or date_type.today().isoformat()
        return self.schedule_service.get_matches_for_date(target_date)
