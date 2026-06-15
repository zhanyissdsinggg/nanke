from __future__ import annotations

from fastapi import APIRouter, HTTPException, status

from app.schemas.team import TeamInfo, TeamRegistryResponse
from app.services.team_registry import get_world_cup_teams, resolve_world_cup_team

router = APIRouter(prefix="/api/teams", tags=["teams"])


@router.get("/worldcup-2026", response_model=TeamRegistryResponse)
def get_world_cup_team_registry() -> TeamRegistryResponse:
    return TeamRegistryResponse(teams=list(get_world_cup_teams()))


@router.get("/worldcup-2026/{team_code}", response_model=TeamInfo)
def get_world_cup_team(team_code: str) -> TeamInfo:
    team = resolve_world_cup_team(team_code)
    if team is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error": {"code": "team_not_found", "message": "World Cup team not found"}},
        )
    return team
