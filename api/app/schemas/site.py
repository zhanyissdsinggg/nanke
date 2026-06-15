from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, Field


class SiteDataStatus(BaseModel):
    source: str = "backend"
    blockers: list[str] = Field(default_factory=list)


class TeamBadgeResponse(BaseModel):
    code: str
    name: str
    flag: str
    flagUrl: str
    fallbackFlagUrl: str | None = None
    fifaRank: str
    iso2: str | None = None
    confederation: str | None = None


class HeroStatResponse(BaseModel):
    value: str
    label: str
    accent: Literal["green", "teal", "gold", "white"] = "green"


class FeaturedMatchResponse(BaseModel):
    venue: str
    time: str
    confidence: int
    aiLean: str
    watchScore: float
    goalPotential: str
    upsetRisk: str
    upsetChance: str
    reportStatus: str
    home: TeamBadgeResponse
    away: TeamBadgeResponse


class TodayMatchResponse(BaseModel):
    time: str
    group: str
    venue: str
    confidence: int
    watchScore: float
    featured: bool = False
    home: TeamBadgeResponse
    away: TeamBadgeResponse


class LiveMatchResponse(BaseModel):
    minute: str
    group: str
    venue: str
    home: TeamBadgeResponse
    away: TeamBadgeResponse
    homeScore: int
    awayScore: int
    possession: list[int]
    shots: list[int]
    onTarget: list[int]
    momentum: list[Literal["green", "red", "neutral"]]


class PredictionProbabilityResponse(BaseModel):
    home: int
    draw: int
    away: int


class PredictionRowResponse(BaseModel):
    matchLabel: str
    time: str
    group: str
    watchScore: float
    aiLean: str
    probabilities: PredictionProbabilityResponse
    confidence: int
    upsetRisk: str
    goalPotential: str
    locked: bool = False


class ProReportResponse(BaseModel):
    badge: str
    title: str
    subtitle: str
    insights: int
    pages: int
    accent: str
    cover: str
    coverPosition: str | None = None
    coverSize: str | None = None


class AiPredictionRowResponse(BaseModel):
    match: str
    time: str
    flags: list[str]
    watch: str
    lean: str
    strength: str
    prob: list[int]
    confidence: int
    risk: str
    riskPct: str
    goals: str
    locked: bool


class AiPredictionsResponse(BaseModel):
    rows: list[AiPredictionRowResponse]


class ReportSectionResponse(BaseModel):
    heading: str
    body: str


class MatchReportResponse(BaseModel):
    slug: str
    title: str
    status: Literal["preview", "full"] = "preview"
    summary: str
    sections: list[ReportSectionResponse]
    sources: list[str] = Field(default_factory=list)


class AboutFeatureDetailResponse(BaseModel):
    slug: str
    title: str
    summary: str
    bullets: list[str]


class ModelNoteResponse(BaseModel):
    slug: str
    title: str
    body: str
    detail: str


class PredictionBoardResponse(BaseModel):
    rows: list[AiPredictionRowResponse]
    modelNotes: list[ModelNoteResponse]


class ProReportListResponse(BaseModel):
    filters: dict[str, str]
    reports: list[dict[str, Any]]


class StatsResponse(BaseModel):
    overviewCards: list[dict[str, Any]]
    statsData: dict[str, list[list[Any]]]
    possessionLeaders: list[dict[str, Any]]
    topScorers: list[dict[str, Any]]


class StatsRankingResponse(BaseModel):
    kind: str
    rows: list[dict[str, Any]]


class StatsExportResponse(BaseModel):
    format: Literal["json"] = "json"
    data: dict[str, Any]


class LiveCenterResponse(BaseModel):
    match: dict[str, Any]
    timeline: list[dict[str, Any]]
    ai: dict[str, Any]
    relatedLiveMatches: list[dict[str, Any]]


class LiveHeatMapResponse(BaseModel):
    player: dict[str, Any]
    zones: list[dict[str, Any]]


class LiveTeamShapeResponse(BaseModel):
    team: dict[str, Any]
    formation: str
    compactnessScore: float
    lines: list[dict[str, Any]]


class LiveAnalysisResponse(BaseModel):
    slug: str
    title: str
    sections: list[ReportSectionResponse]


class LiveTimelineResponse(BaseModel):
    slug: str
    events: list[dict[str, Any]]


class SiteSnapshotResponse(BaseModel):
    data_status: SiteDataStatus
    navigationItems: list[dict[str, str]]
    heroStats: list[HeroStatResponse]
    featuredMatch: FeaturedMatchResponse
    todayMatches: list[TodayMatchResponse]
    liveMatches: list[LiveMatchResponse]
    predictionRows: list[PredictionRowResponse]
    proReports: list[ProReportResponse]
    trustedBrands: list[str]
