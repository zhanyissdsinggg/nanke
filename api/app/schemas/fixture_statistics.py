from __future__ import annotations

from pydantic import BaseModel


class FixtureTeamStatistics(BaseModel):
    team_external_id: str | None = None
    team_name: str
    shots_on_goal: float = 0.0
    total_shots: float = 0.0
    shots_inside_box: float = 0.0
    possession_pct: float = 0.0
    passes_accurate: float = 0.0
    pass_accuracy_pct: float = 0.0
    corners: float = 0.0
    fouls: float = 0.0
    source: str = "api-football"
