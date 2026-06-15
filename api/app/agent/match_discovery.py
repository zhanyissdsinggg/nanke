from __future__ import annotations

from dataclasses import dataclass
import re
from datetime import UTC, date, datetime, timedelta
from typing import Protocol

from app.agent.response_models import AgentSource
from app.schemas.live import LiveFixture


class MatchDiscoveryClient(Protocol):
    def get_live_fixtures(self) -> list[LiveFixture]: ...

    def get_fixtures(self, league_id: str, season: int, date: str | None = None) -> list[LiveFixture]: ...

    def get_fixture_statistics(self, fixture_id: str): ...


@dataclass(frozen=True)
class DiscoveredMatch:
    match_key: str
    fixture_id: str
    home_team: str
    away_team: str
    competition: str
    kickoff_time: str | None
    status: str
    readiness: str
    missing_data: list[str]
    sources: list[AgentSource]


@dataclass(frozen=True)
class MatchDiscoveryResult:
    matches: list[DiscoveredMatch]
    unavailable_reason: str | None = None

    @property
    def available(self) -> bool:
        return self.unavailable_reason is None


class MatchDiscovery:
    WORLD_CUP_LEAGUE_ID = "1"

    def __init__(self, client: MatchDiscoveryClient, api_football_configured: bool, season: int = 2026) -> None:
        self.client = client
        self.api_football_configured = api_football_configured
        self.season = season

    def discover(self, query: str) -> MatchDiscoveryResult:
        if not self.api_football_configured:
            return MatchDiscoveryResult(matches=[], unavailable_reason="api_football_unavailable")

        target_date = self._date_from_query(query)
        try:
            fixtures = self.client.get_live_fixtures() if "live" in query.lower() else self.client.get_fixtures(
                self.WORLD_CUP_LEAGUE_ID,
                self.season,
                target_date.isoformat(),
            )
        except Exception as exc:
            return MatchDiscoveryResult(matches=[], unavailable_reason=f"fixture_lookup_failed: {str(exc)[:160]}")

        matches = [self._candidate_from_fixture(fixture) for fixture in fixtures[:8]]
        return MatchDiscoveryResult(matches=matches)

    def _candidate_from_fixture(self, fixture: LiveFixture) -> DiscoveredMatch:
        missing_data: list[str] = []
        try:
            statistics = self.client.get_fixture_statistics(fixture.external_id)
        except Exception:
            statistics = []
            missing_data.append("fixture statistics")

        if len(statistics) < 2:
            missing_data.append("team statistics")
        if fixture.home_team.external_id is None or fixture.away_team.external_id is None:
            missing_data.append("team identifiers")

        readiness = "ready" if not missing_data else "partial"
        return DiscoveredMatch(
            match_key=f"api-football:{fixture.external_id}",
            fixture_id=fixture.external_id,
            home_team=fixture.home_team.name,
            away_team=fixture.away_team.name,
            competition=fixture.competition,
            kickoff_time=None,
            status=fixture.status,
            readiness=readiness,
            missing_data=missing_data,
            sources=[AgentSource(title="api-football", tier=1)],
        )

    def _date_from_query(self, query: str) -> date:
        normalized = query.lower()
        date_match = re.search(r"\b(\d{4}-\d{2}-\d{2})\b", normalized)
        if date_match:
            return date.fromisoformat(date_match.group(1))
        today = datetime.now(UTC).date()
        if "tomorrow" in normalized or "明天" in normalized:
            return today + timedelta(days=1)
        return today
