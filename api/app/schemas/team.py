from __future__ import annotations

from pydantic import BaseModel


class TeamInfo(BaseModel):
    fifa_code: str
    name: str
    iso2: str
    emoji: str
    confederation: str
    flag_url: str
    fallback_flag_url: str | None = None


class TeamRegistryResponse(BaseModel):
    teams: list[TeamInfo]
