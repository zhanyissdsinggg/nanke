from __future__ import annotations

from pydantic import BaseModel


class ScheduleMatch(BaseModel):
    stage: str
    date: str
    time: str | None = None
    home_team: str
    away_team: str
    home_team_code: str | None = None
    away_team_code: str | None = None
    home_team_flag_url: str | None = None
    away_team_flag_url: str | None = None
    group_name: str | None = None
    venue: str | None = None


class WorldCupSchedule(BaseModel):
    name: str
    matches: list[ScheduleMatch]
