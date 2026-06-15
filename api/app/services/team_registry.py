from __future__ import annotations

import json
import re
import unicodedata
from functools import lru_cache
from pathlib import Path

from app.schemas.team import TeamInfo

_TEAM_DATA_PATH = Path(__file__).resolve().parents[3] / "data" / "worldcup-teams-2026.json"

_ALIASES = {
    "bosnia": "BIH",
    "bosnia and herzegovina": "BIH",
    "bosnia herzegovina": "BIH",
    "cape verde": "CPV",
    "cabo verde": "CPV",
    "congo dr": "COD",
    "democratic republic of congo": "COD",
    "dr congo": "COD",
    "ivory coast": "CIV",
    "cote divoire": "CIV",
    "cote d ivoire": "CIV",
    "cote d'ivoire": "CIV",
    "curacao": "CUW",
    "czech republic": "CZE",
    "czechia": "CZE",
    "england": "ENG",
    "iran": "IRN",
    "iran islamic republic": "IRN",
    "korea republic": "KOR",
    "south korea": "KOR",
    "netherlands": "NED",
    "holland": "NED",
    "paraguay": "PAR",
    "saudi arabia": "KSA",
    "scotland": "SCO",
    "south africa": "RSA",
    "turkey": "TUR",
    "turkiye": "TUR",
    "türkiye": "TUR",
    "united states": "USA",
    "united states of america": "USA",
    "usa": "USA",
    "usmnt": "USA",
}


def _normalize(value: str) -> str:
    normalized = unicodedata.normalize("NFKD", value)
    ascii_value = normalized.encode("ascii", "ignore").decode("ascii")
    return re.sub(r"[^a-z0-9]+", " ", ascii_value.lower()).strip()


@lru_cache(maxsize=1)
def get_world_cup_teams() -> tuple[TeamInfo, ...]:
    payload = json.loads(_TEAM_DATA_PATH.read_text(encoding="utf-8"))
    return tuple(
        TeamInfo(
            fifa_code=item["fifaCode"],
            name=item["name"],
            iso2=item["iso2"],
            emoji=item["emoji"],
            confederation=item["confederation"],
            flag_url=item["flagUrl"],
            fallback_flag_url=item.get("fallbackFlagUrl"),
        )
        for item in payload
    )


@lru_cache(maxsize=1)
def _team_lookup() -> dict[str, TeamInfo]:
    teams = get_world_cup_teams()
    lookup: dict[str, TeamInfo] = {}

    for team in teams:
        lookup[team.fifa_code.upper()] = team
        lookup[_normalize(team.fifa_code)] = team
        lookup[_normalize(team.name)] = team

    for alias, code in _ALIASES.items():
        team = lookup.get(code)
        if team is not None:
            lookup[_normalize(alias)] = team

    return lookup


def resolve_world_cup_team(value: str | None) -> TeamInfo | None:
    if not value:
        return None

    stripped = value.strip()
    return _team_lookup().get(stripped.upper()) or _team_lookup().get(_normalize(stripped))
