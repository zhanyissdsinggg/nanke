from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Protocol

from fastapi import HTTPException, status

from app.schemas.prediction import (
    TournamentDataReadiness,
    TournamentSeedTeamsResponse,
    TournamentSimulationRequest,
    TournamentSimulationResponse,
    TournamentSimulationTeam,
)
from app.schemas.schedule import WorldCupSchedule


class TournamentScheduleClient(Protocol):
    def read_schedule(self) -> WorldCupSchedule:
        pass


class TeamStrengthMap:
    def __init__(self, strengths: dict[str, TournamentSimulationTeam]) -> None:
        self.strengths = {team_name.casefold(): strength for team_name, strength in strengths.items()}

    @classmethod
    def from_json_file(cls, path: Path) -> TeamStrengthMap:
        if not path.exists():
            return cls({})
        payload = json.loads(path.read_text(encoding="utf-8"))
        strengths = {
            item["team"]: TournamentSimulationTeam(
                team=item["team"],
                expected_goals_for=item["expected_goals_for"],
                expected_goals_against=item["expected_goals_against"],
                elo=item["elo"],
            )
            for item in payload.get("teams", [])
        }
        return cls(strengths)

    def get(self, team_name: str) -> TournamentSimulationTeam | None:
        return self.strengths.get(team_name.casefold())


class TournamentSimulationService:
    supported_team_counts = {4, 8, 16}
    required_worldcup_team_count = 48

    def __init__(
        self,
        schedule_client: TournamentScheduleClient | None = None,
        team_strengths: TeamStrengthMap | None = None,
    ) -> None:
        self.schedule_client = schedule_client
        self.team_strengths = team_strengths or TeamStrengthMap({})

    def simulate(self, payload: TournamentSimulationRequest) -> TournamentSimulationResponse:
        raise HTTPException(
            status_code=status.HTTP_410_GONE,
            detail={
                "error": {
                    "code": "simulation_disabled",
                    "message": "Tournament simulation is disabled because commercial predictions require real match data and GPT reasoning.",
                }
            },
        )

    def list_seed_teams(self) -> TournamentSeedTeamsResponse:
        if self.schedule_client is None:
            return TournamentSeedTeamsResponse(
                source="openfootball",
                teams=[],
                warnings=["OpenFootball schedule client is not configured"],
                readiness=self._readiness(real_team_count=0, placeholder_team_count=0),
            )

        schedule = self.schedule_client.read_schedule()
        team_names = []
        skipped_placeholders = 0
        for match in schedule.matches:
            for team_name in [match.home_team, match.away_team]:
                if _is_placeholder_team(team_name):
                    skipped_placeholders += 1
                    continue
                if team_name not in team_names:
                    team_names.append(team_name)

        warnings = []
        if skipped_placeholders:
            warnings.append("Skipped placeholder teams from OpenFootball knockout placeholders")
        verified_teams = [self.team_strengths.get(team_name) for team_name in team_names]
        missing_verified_metrics = len([team_name for team_name in team_names if self.team_strengths.get(team_name) is None])
        if missing_verified_metrics:
            warnings.append(
                f"Excluded {missing_verified_metrics} teams without verified API-Football metrics; no fallback strength values are generated"
            )

        return TournamentSeedTeamsResponse(
            source="openfootball",
            teams=[team for team in verified_teams if team is not None],
            warnings=warnings,
            readiness=self._readiness(real_team_count=len(team_names), placeholder_team_count=skipped_placeholders),
        )

    def _readiness(self, real_team_count: int, placeholder_team_count: int) -> TournamentDataReadiness:
        missing_team_count = max(self.required_worldcup_team_count - real_team_count, 0)
        return TournamentDataReadiness(
            real_team_count=real_team_count,
            placeholder_team_count=placeholder_team_count,
            required_team_count=self.required_worldcup_team_count,
            missing_team_count=missing_team_count,
            is_ready_for_full_worldcup=missing_team_count == 0 and placeholder_team_count == 0,
        )


def _is_placeholder_team(team_name: str) -> bool:
    return bool(re.fullmatch(r"[WL]\d+", team_name.strip()))
