from __future__ import annotations

from pydantic import BaseModel


class LiveTeam(BaseModel):
    external_id: str | None = None
    name: str


class LiveScore(BaseModel):
    home: int | None = None
    away: int | None = None


class LiveFixture(BaseModel):
    external_id: str
    competition: str
    season: int | None = None
    home_team: LiveTeam
    away_team: LiveTeam
    status: str
    minute: int | None = None
    score: LiveScore
    source: str = "api-football"
