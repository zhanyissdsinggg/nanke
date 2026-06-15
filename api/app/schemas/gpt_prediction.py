from __future__ import annotations

from pydantic import BaseModel, Field

from app.schemas.api_football import ApiFootballLeague
from app.schemas.fixture_statistics import FixtureTeamStatistics
from app.schemas.live import LiveFixture


class GptMatchPredictionRequest(BaseModel):
    fixture_id: str = Field(min_length=1)


class GptSourcedSearchPredictionRequest(BaseModel):
    query: str = Field(min_length=3, max_length=500)


class GptSourcedSearchMatch(BaseModel):
    home_team: str
    away_team: str
    competition: str | None = None
    kickoff_time: str | None = None


class GptSourcedSearchSource(BaseModel):
    title: str
    url: str | None = None
    tier: int = Field(ge=1, le=3)
    checked_at: str | None = None


class GptSourcedSearchPredictionResponse(BaseModel):
    available: bool
    match: GptSourcedSearchMatch | None = None
    confirmed_facts: list[str]
    analysis: str
    recommendation: str | None = None
    confidence: str | None = None
    risk: str | None = None
    data_limitations: list[str]
    sources: list[GptSourcedSearchSource]
    unavailable_reason: str | None = None


class GptMatchPredictionResponse(BaseModel):
    fixture: LiveFixture
    statistics: list[FixtureTeamStatistics]
    prediction_text: str
    model: str
    sources: list[str]


class GptFixtureOptionsResponse(BaseModel):
    fixtures: list[LiveFixture]


class GptLeagueOptionsResponse(BaseModel):
    leagues: list[ApiFootballLeague]


class GptPredictionReadinessResponse(BaseModel):
    api_football_key_configured: bool
    openai_key_configured: bool
    tavily_key_configured: bool = False
    league_search_ready: bool
    fixture_lookup_ready: bool
    fixture_statistics_ready: bool
    gpt_prediction_ready: bool
    sourced_search_prediction_ready: bool = False
    model: str
    blockers: list[str]


class GptFixtureStatisticsReadinessResponse(BaseModel):
    fixture_id: str
    statistics_ready: bool
    team_statistics_count: int
    required_team_statistics_count: int = 2
    blockers: list[str]
    statistics: list[FixtureTeamStatistics]
