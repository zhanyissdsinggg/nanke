from __future__ import annotations

from dataclasses import dataclass
from typing import Protocol

from app.schemas.fixture_statistics import FixtureTeamStatistics
from app.schemas.live import LiveFixture


class MatchContextClient(Protocol):
    def get_fixture_by_id(self, fixture_id: str) -> LiveFixture | None: ...

    def get_fixture_statistics(self, fixture_id: str) -> list[FixtureTeamStatistics]: ...


@dataclass(frozen=True)
class MatchContext:
    fixture_id: str
    fixture: LiveFixture | None
    statistics: list[FixtureTeamStatistics]
    missing_data: list[str]
    unavailable_reason: str | None = None

    @property
    def available(self) -> bool:
        return self.unavailable_reason is None

    @property
    def prediction_ready(self) -> bool:
        return self.available and self.fixture is not None and len(self.statistics) >= 2 and not self.missing_data

    def to_prompt_context(self) -> str:
        if self.fixture is None:
            return f"Fixture {self.fixture_id} could not be verified."
        stats_lines = [
            (
                f"{stat.team_name}: shots_on_goal={stat.shots_on_goal}, total_shots={stat.total_shots}, "
                f"possession_pct={stat.possession_pct}, corners={stat.corners}, fouls={stat.fouls}"
            )
            for stat in self.statistics
        ]
        return "\n".join(
            [
                f"Verified fixture_id={self.fixture_id}",
                f"Match: {self.fixture.home_team.name} vs {self.fixture.away_team.name}",
                f"Competition: {self.fixture.competition}",
                f"Status: {self.fixture.status}",
                "Statistics:",
                *(stats_lines or ["No fixture statistics available"]),
                f"Missing data: {', '.join(self.missing_data) if self.missing_data else 'None'}",
            ]
        )


class MatchContextBuilder:
    def __init__(self, client: MatchContextClient, api_football_configured: bool) -> None:
        self.client = client
        self.api_football_configured = api_football_configured

    def build(self, fixture_id: str) -> MatchContext:
        if not self.api_football_configured:
            return MatchContext(
                fixture_id=fixture_id,
                fixture=None,
                statistics=[],
                missing_data=[],
                unavailable_reason="api_football_unavailable",
            )
        try:
            fixture = self.client.get_fixture_by_id(fixture_id)
        except Exception as exc:
            return MatchContext(
                fixture_id=fixture_id,
                fixture=None,
                statistics=[],
                missing_data=[],
                unavailable_reason=f"fixture_lookup_failed: {str(exc)[:160]}",
            )
        if fixture is None:
            return MatchContext(
                fixture_id=fixture_id,
                fixture=None,
                statistics=[],
                missing_data=[],
                unavailable_reason="fixture_not_found",
            )
        missing_data: list[str] = []
        try:
            statistics = self.client.get_fixture_statistics(fixture_id)
        except Exception:
            statistics = []
            missing_data.append("fixture statistics")
        if len(statistics) < 2:
            missing_data.append("team statistics")
        return MatchContext(
            fixture_id=fixture_id,
            fixture=fixture,
            statistics=statistics,
            missing_data=missing_data,
        )
