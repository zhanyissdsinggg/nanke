import json
from pathlib import Path

from app.schemas.schedule import ScheduleMatch, WorldCupSchedule
from app.services.team_registry import resolve_world_cup_team


class OpenFootballClient:
    def __init__(self, schedule_path: Path) -> None:
        self.schedule_path = schedule_path

    def read_schedule(self) -> WorldCupSchedule:
        payload = json.loads(self.schedule_path.read_text(encoding="utf-8"))

        matches = [
            self._normalize_match(item)
            for item in payload.get("matches", [])
        ]

        return WorldCupSchedule(name=payload["name"], matches=matches)

    def _normalize_match(self, item: dict) -> ScheduleMatch:
        home_team = resolve_world_cup_team(item["team1"])
        away_team = resolve_world_cup_team(item["team2"])

        return ScheduleMatch(
            stage=item["round"],
            date=item["date"],
            time=item.get("time"),
            home_team=item["team1"],
            away_team=item["team2"],
            home_team_code=home_team.fifa_code if home_team else None,
            away_team_code=away_team.fifa_code if away_team else None,
            home_team_flag_url=home_team.flag_url if home_team else None,
            away_team_flag_url=away_team.flag_url if away_team else None,
            group_name=item.get("group"),
            venue=item.get("ground"),
        )
