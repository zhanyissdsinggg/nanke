from fastapi import APIRouter, Depends
from redis import Redis

from app.config import settings
from app.connectors.api_football_client import ApiFootballClient
from app.schemas.live import LiveFixture
from app.services.live_score_service import LiveScoreService

router = APIRouter(prefix="/api/live", tags=["live"])


class LiveMatchesResponse(dict):
    pass


def get_live_score_service() -> LiveScoreService:
    api_client = ApiFootballClient(settings.api_football_base_url, settings.api_football_key)
    redis_client = Redis.from_url(settings.redis_url)
    return LiveScoreService(api_client=api_client, redis_client=redis_client)


@router.get("/matches")
def get_live_matches(service: LiveScoreService = Depends(get_live_score_service)) -> dict[str, list[LiveFixture]]:
    return {"matches": service.get_live_matches()}
