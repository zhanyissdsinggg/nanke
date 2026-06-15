from __future__ import annotations

from dataclasses import asdict, is_dataclass
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, Query, status

from ..config import settings
from ..connectors.api_football_client import ApiFootballClient
from ..connectors.openfootball_client import OpenFootballClient
from ..connectors.openai_responses_client import OpenAIResponsesClient
from ..connectors.tavily_search_client import TavilySearchClient
from ..agent.gpt_search_prediction import GptSearchPredictionService
from ..schemas.gpt_prediction import (
    GptFixtureOptionsResponse,
    GptFixtureStatisticsReadinessResponse,
    GptLeagueOptionsResponse,
    GptMatchPredictionRequest,
    GptMatchPredictionResponse,
    GptPredictionReadinessResponse,
    GptSourcedSearchMatch,
    GptSourcedSearchPredictionRequest,
    GptSourcedSearchPredictionResponse,
    GptSourcedSearchSource,
)
from ..prediction.live_service import LivePredictionService
from ..prediction.service import PredictionService, get_prediction_service
from ..rate_limit import get_rate_limit_redis, require_rate_limit
from ..schemas.live_prediction import LivePredictionRequest, LivePredictionResponse
from ..schemas.prediction import (
    PredictionRecentFeatures,
    PredictionRequest,
    PreMatchPredictionResponse,
    TournamentSeedTeamsResponse,
    TournamentSimulationRequest,
    TournamentSimulationResponse,
)
from ..services.recent_features_service import RecentFeaturesService
from ..services.gpt_match_prediction_service import GptMatchPredictionService
from ..services.tournament_simulation_service import TournamentSimulationService
from ..security import get_current_user
from ..db.database import get_db
from ..db.models import User

router = APIRouter(prefix="/api/predictions", tags=["predictions"])


def get_live_prediction_service() -> LivePredictionService:
    return LivePredictionService()


def get_api_football_client() -> ApiFootballClient:
    return ApiFootballClient(settings.api_football_base_url, settings.api_football_key)


def get_recent_features_service() -> RecentFeaturesService:
    api_client = get_api_football_client()
    return RecentFeaturesService(api_client, redis_client=get_rate_limit_redis())


def get_gpt_match_prediction_service() -> GptMatchPredictionService:
    api_client = get_api_football_client()
    gpt_client = OpenAIResponsesClient(settings.openai_api_key, settings.openai_model, settings.openai_base_url)
    return GptMatchPredictionService(
        api_client=api_client,
        gpt_client=gpt_client,
        api_football_configured=bool(settings.api_football_key),
        gpt_configured=bool(settings.openai_api_key),
        model=settings.openai_model,
    )


def get_gpt_search_prediction_service() -> GptSearchPredictionService:
    gpt_client = OpenAIResponsesClient(settings.openai_api_key, settings.openai_model, settings.openai_base_url)
    web_search_client = TavilySearchClient(settings.tavily_api_key, settings.tavily_base_url) if settings.tavily_api_key else None
    return GptSearchPredictionService(
        gpt_client=gpt_client,
        gpt_configured=bool(settings.openai_api_key),
        web_search_client=web_search_client,
    )


def get_tournament_simulation_service() -> TournamentSimulationService:
    schedule_path = Path(__file__).parents[4] / "data" / "openfootball" / "worldcup-2026.json"
    return TournamentSimulationService(
        schedule_client=OpenFootballClient(schedule_path),
    )


@router.post("/pre-match", response_model=PreMatchPredictionResponse)
def predict_pre_match(
    payload: PredictionRequest,
    service: PredictionService = Depends(get_prediction_service),
) -> PreMatchPredictionResponse:
    raise HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail={
            "error": {
                "code": "gpt_prediction_unavailable",
                "message": "GPT prediction is unavailable until real API-Football match data and source mapping are connected.",
            }
        },
    )


@router.post("/live", response_model=LivePredictionResponse)
def predict_live(
    payload: LivePredictionRequest,
    service: LivePredictionService = Depends(get_live_prediction_service),
) -> LivePredictionResponse:
    raise HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail={
            "error": {
                "code": "gpt_prediction_unavailable",
                "message": "GPT live prediction is unavailable until real API-Football live match data is connected.",
            }
        },
    )


@router.get(
    "/recent-features",
    response_model=PredictionRecentFeatures,
    dependencies=[Depends(require_rate_limit("prediction-recent-features", limit=20, window_seconds=60))],
)
def recent_features(
    team_id: str,
    window: int = Query(default=10, ge=1, le=20),
    _current_user: User = Depends(get_current_user),
    service: RecentFeaturesService = Depends(get_recent_features_service),
) -> PredictionRecentFeatures:
    features = service.build_for_team(team_id, window=window)
    return PredictionRecentFeatures.model_validate(asdict(features) if is_dataclass(features) else features)


@router.get("/fixture-options", response_model=GptFixtureOptionsResponse)
def fixture_options(
    league_id: str,
    season: int,
    date: str | None = None,
    api_client: ApiFootballClient = Depends(get_api_football_client),
) -> GptFixtureOptionsResponse:
    return GptFixtureOptionsResponse(fixtures=api_client.get_fixtures(league_id=league_id, season=season, date=date))


@router.get("/league-options", response_model=GptLeagueOptionsResponse)
def league_options(
    search: str,
    season: int | None = None,
    api_client: ApiFootballClient = Depends(get_api_football_client),
) -> GptLeagueOptionsResponse:
    return GptLeagueOptionsResponse(leagues=api_client.search_leagues(search=search, season=season))


@router.get("/fixture-statistics-readiness", response_model=GptFixtureStatisticsReadinessResponse)
def fixture_statistics_readiness(
    fixture_id: str,
    api_client: ApiFootballClient = Depends(get_api_football_client),
) -> GptFixtureStatisticsReadinessResponse:
    required_team_statistics_count = 2
    if not settings.api_football_key:
        return GptFixtureStatisticsReadinessResponse(
            fixture_id=fixture_id,
            statistics_ready=False,
            team_statistics_count=0,
            required_team_statistics_count=required_team_statistics_count,
            blockers=["API_FOOTBALL_KEY is not configured"],
            statistics=[],
        )

    statistics_payload = api_client.get_fixture_statistics(fixture_id)
    team_statistics_count = len(statistics_payload)
    blockers = []
    if team_statistics_count < required_team_statistics_count:
        blockers.append("API-Football fixture statistics must include both teams")

    return GptFixtureStatisticsReadinessResponse(
        fixture_id=fixture_id,
        statistics_ready=team_statistics_count >= required_team_statistics_count,
        team_statistics_count=team_statistics_count,
        required_team_statistics_count=required_team_statistics_count,
        blockers=blockers,
        statistics=statistics_payload,
    )


@router.get("/gpt-readiness", response_model=GptPredictionReadinessResponse)
def gpt_readiness() -> GptPredictionReadinessResponse:
    api_football_ready = bool(settings.api_football_key)
    openai_ready = bool(settings.openai_api_key)
    tavily_ready = bool(settings.tavily_api_key)
    sourced_search_ready = openai_ready and tavily_ready
    blockers = []
    if not openai_ready:
        blockers.append("OPENAI_API_KEY is not configured")
    if not tavily_ready:
        blockers.append("TAVILY_API_KEY is not configured")

    return GptPredictionReadinessResponse(
        api_football_key_configured=api_football_ready,
        openai_key_configured=openai_ready,
        tavily_key_configured=tavily_ready,
        league_search_ready=api_football_ready,
        fixture_lookup_ready=api_football_ready,
        fixture_statistics_ready=api_football_ready,
        gpt_prediction_ready=sourced_search_ready,
        sourced_search_prediction_ready=sourced_search_ready,
        model=settings.openai_model,
        blockers=blockers,
    )


@router.post(
    "/gpt-match",
    response_model=GptMatchPredictionResponse,
    dependencies=[Depends(require_rate_limit("prediction-gpt-match", limit=20, window_seconds=60))],
)
def predict_gpt_match(
    payload: GptMatchPredictionRequest,
    service: GptMatchPredictionService = Depends(get_gpt_match_prediction_service),
    db=Depends(get_db),
) -> GptMatchPredictionResponse:
    return service.predict_fixture(payload.fixture_id, db=db)


@router.post(
    "/sourced-search",
    response_model=GptSourcedSearchPredictionResponse,
    dependencies=[Depends(require_rate_limit("prediction-sourced-search", limit=20, window_seconds=60))],
)
def predict_sourced_search(
    payload: GptSourcedSearchPredictionRequest,
    service: GptSearchPredictionService = Depends(get_gpt_search_prediction_service),
) -> GptSourcedSearchPredictionResponse:
    result = service.predict(payload.query)
    return GptSourcedSearchPredictionResponse(
        available=result.available,
        match=GptSourcedSearchMatch(**result.match.__dict__) if result.match is not None else None,
        confirmed_facts=result.confirmed_facts,
        analysis=result.analysis,
        recommendation=result.recommendation,
        confidence=result.confidence,
        risk=result.risk,
        data_limitations=result.data_limitations,
        sources=[
            GptSourcedSearchSource(
                title=source.title,
                url=source.url,
                tier=source.tier,
                checked_at=source.checked_at,
            )
            for source in result.sources
        ],
        unavailable_reason=result.unavailable_reason,
    )


@router.post("/tournament-simulation", response_model=TournamentSimulationResponse)
def simulate_tournament(
    payload: TournamentSimulationRequest,
    service: TournamentSimulationService = Depends(get_tournament_simulation_service),
) -> TournamentSimulationResponse:
    return service.simulate(payload)


@router.get("/tournament-seed-teams", response_model=TournamentSeedTeamsResponse)
def tournament_seed_teams(
    service: TournamentSimulationService = Depends(get_tournament_simulation_service),
) -> TournamentSeedTeamsResponse:
    return service.list_seed_teams()
