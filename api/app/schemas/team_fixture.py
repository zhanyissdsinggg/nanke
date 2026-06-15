from __future__ import annotations

from pydantic import BaseModel


class TeamFixture(BaseModel):
    fixture_id: str
    date: str | None = None
    home_team_external_id: str | None = None
    home_team_name: str
    away_team_external_id: str | None = None
    away_team_name: str
    home_goals: int | None = None
    away_goals: int | None = None
    source: str = "api-football"
