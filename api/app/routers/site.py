from __future__ import annotations

from fastapi import APIRouter

from app.schemas.site import (
    AboutFeatureDetailResponse,
    AiPredictionsResponse,
    LiveAnalysisResponse,
    LiveCenterResponse,
    LiveHeatMapResponse,
    LiveTeamShapeResponse,
    LiveTimelineResponse,
    MatchReportResponse,
    PredictionBoardResponse,
    ProReportListResponse,
    SiteSnapshotResponse,
    StatsExportResponse,
    StatsRankingResponse,
    StatsResponse,
)
from app.services.site_data_service import SiteDataService

router = APIRouter(prefix="/api/site", tags=["site"])


def get_site_data_service() -> SiteDataService:
    return SiteDataService()


@router.get("/snapshot", response_model=SiteSnapshotResponse)
def site_snapshot() -> SiteSnapshotResponse:
    return get_site_data_service().snapshot()


@router.get("/ai-predictions", response_model=AiPredictionsResponse)
def ai_predictions() -> AiPredictionsResponse:
    return get_site_data_service().ai_predictions()


@router.get("/prediction-board", response_model=PredictionBoardResponse)
def prediction_board() -> PredictionBoardResponse:
    return get_site_data_service().prediction_board()


@router.get("/match-reports/{slug}", response_model=MatchReportResponse)
def match_report(slug: str) -> MatchReportResponse:
    return get_site_data_service().match_report(slug)


@router.get("/about/features/{slug}", response_model=AboutFeatureDetailResponse)
def about_feature_detail(slug: str) -> AboutFeatureDetailResponse:
    return get_site_data_service().about_feature_detail(slug)


@router.get("/pro-reports", response_model=ProReportListResponse)
def pro_reports(category: str = "all", sort: str = "relevant") -> ProReportListResponse:
    return get_site_data_service().pro_report_list(category=category, sort=sort)


@router.get("/stats", response_model=StatsResponse)
def site_stats() -> StatsResponse:
    return get_site_data_service().stats()


@router.get("/stats/rankings/{kind}", response_model=StatsRankingResponse)
def stats_ranking(kind: str) -> StatsRankingResponse:
    return get_site_data_service().stats_ranking(kind)


@router.get("/stats/export", response_model=StatsExportResponse)
def stats_export() -> StatsExportResponse:
    return get_site_data_service().stats_export()


@router.get("/live-center/{slug}", response_model=LiveCenterResponse)
def live_center(slug: str) -> LiveCenterResponse:
    return get_site_data_service().live_center(slug)


@router.get("/live-center/{slug}/heat-map", response_model=LiveHeatMapResponse)
def live_heat_map(slug: str) -> LiveHeatMapResponse:
    return get_site_data_service().live_heat_map(slug)


@router.get("/live-center/{slug}/team-shape", response_model=LiveTeamShapeResponse)
def live_team_shape(slug: str) -> LiveTeamShapeResponse:
    return get_site_data_service().live_team_shape(slug)


@router.get("/live-center/{slug}/analysis", response_model=LiveAnalysisResponse)
def live_analysis(slug: str) -> LiveAnalysisResponse:
    return get_site_data_service().live_analysis(slug)


@router.get("/live-center/{slug}/timeline", response_model=LiveTimelineResponse)
def live_timeline(slug: str) -> LiveTimelineResponse:
    return get_site_data_service().live_timeline(slug)
