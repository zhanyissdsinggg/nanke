from __future__ import annotations

from pydantic import BaseModel


class ApiFootballLeague(BaseModel):
    external_id: str
    name: str
    country: str
    league_type: str
    seasons: list[int]
