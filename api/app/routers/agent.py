from pathlib import Path

from fastapi import APIRouter, Depends, Header, HTTPException, status
from redis import Redis
from sqlalchemy.orm import Session

from app.agent.access_policy import AgentAccessPolicy
from app.agent.external_search import AgentExternalSearch
from app.agent.gpt_search_prediction import GptSearchPredictionService
from app.agent.intent_parser import AgentIntentParser
from app.agent.match_discovery import MatchDiscovery
from app.agent.orchestrator import AgentOrchestrator
from app.auth.tokens import verify_access_token
from app.config import settings
from app.connectors.api_football_client import ApiFootballClient
from app.connectors.openfootball_client import OpenFootballClient
from app.connectors.openai_responses_client import OpenAIResponsesClient
from app.connectors.tavily_search_client import TavilySearchClient
from app.db.database import get_db
from app.db.models import AgentReport, User
from app.rate_limit import require_rate_limit
from app.schemas.agent import AgentChatRequest, AgentChatResponse, AgentReportListResponse, AgentReportResponse
from app.services.agent_service import AgentService
from app.services.gpt_match_prediction_service import GptMatchPredictionService
from app.services.live_score_service import LiveScoreService
from app.services.schedule_service import ScheduleService
from app.tools.live_tools import LiveTools
from app.tools.schedule_tools import ScheduleTools

router = APIRouter(prefix="/api/agent", tags=["agent"])


def get_agent_service() -> AgentService:
    api_client = ApiFootballClient(settings.api_football_base_url, settings.api_football_key)
    redis_client = MemoryCache() if settings.redis_url == "memory://test" else Redis.from_url(settings.redis_url)
    live_service = LiveScoreService(api_client=api_client, redis_client=redis_client)
    schedule_path = Path(__file__).parents[4] / "data" / "openfootball" / "worldcup-2026.json"
    schedule_service = ScheduleService(OpenFootballClient(schedule_path))
    gpt_client = OpenAIResponsesClient(settings.openai_api_key, settings.openai_model, settings.openai_base_url)
    gpt_service = GptMatchPredictionService(
        api_client=api_client,
        gpt_client=gpt_client,
        api_football_configured=bool(settings.api_football_key),
        gpt_configured=bool(settings.openai_api_key),
        model=settings.openai_model,
    )
    gpt_search_prediction_service = GptSearchPredictionService(
        gpt_client=gpt_client,
        gpt_configured=bool(settings.openai_api_key),
        web_search_client=TavilySearchClient(settings.tavily_api_key, settings.tavily_base_url) if settings.tavily_api_key else None,
    )
    orchestrator = AgentOrchestrator(
        intent_parser=AgentIntentParser(),
        external_search=AgentExternalSearch(gpt_client=gpt_client, gpt_configured=bool(settings.openai_api_key)),
        access_policy=AgentAccessPolicy(),
        match_discovery=MatchDiscovery(
            api_client,
            api_football_configured=bool(settings.api_football_key),
            season=settings.world_cup_season,
        ),
        gpt_prediction_service=gpt_service,
        gpt_search_prediction_service=gpt_search_prediction_service,
    )
    return AgentService(
        live_tools=LiveTools(live_service),
        schedule_tools=ScheduleTools(schedule_service),
        gpt_prediction_service=gpt_service,
        gpt_search_prediction_service=gpt_search_prediction_service,
        orchestrator=orchestrator,
    )


class MemoryCache:
    def __init__(self) -> None:
        self.values: dict[str, str] = {}

    def get(self, key: str):
        return self.values.get(key)

    def setex(self, key: str, ttl: int, value: str):
        self.values[key] = value


def get_optional_user(
    authorization: str | None = Header(default=None),
    db: Session = Depends(get_db),
) -> User | None:
    if not authorization:
        return None
    if not authorization.lower().startswith("bearer "):
        return None
    token = authorization.split(" ", 1)[1].strip()
    user_id = verify_access_token(token, settings.auth_token_secret)
    if user_id is None:
        return None
    user = db.get(User, user_id)
    if user is None or not user.is_active:
        return None
    return user


def agent_report_response(report: AgentReport) -> AgentReportResponse:
    return AgentReportResponse(
        id=report.id,
        user_id=report.user_id,
        conversation_id=report.conversation_id,
        user_query=report.user_query,
        title=report.title,
        summary=report.summary,
        content_markdown=report.content_markdown,
        sources=[str(source) for source in report.sources],
    )


@router.post("/chat", dependencies=[Depends(require_rate_limit("agent-chat", limit=30, window_seconds=60))])
def chat(
    request: AgentChatRequest,
    service: AgentService = Depends(get_agent_service),
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
) -> AgentChatResponse:
    if isinstance(service, AgentService):
        return service.chat(conversation_id=request.conversation_id, message=request.message, db=db, user=current_user)
    return service.chat(conversation_id=request.conversation_id, message=request.message)


@router.get("/reports", response_model=AgentReportListResponse)
def list_my_agent_reports(
    current_user: User = Depends(get_optional_user),
    db: Session = Depends(get_db),
) -> AgentReportListResponse:
    if current_user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail={"error": {"code": "not_authenticated", "message": "Login required"}})
    reports = (
        db.query(AgentReport)
        .filter(AgentReport.user_id == current_user.id)
        .order_by(AgentReport.created_at.desc(), AgentReport.id.desc())
        .limit(20)
        .all()
    )
    return AgentReportListResponse(reports=[agent_report_response(report) for report in reports])


@router.get("/reports/{report_id}", response_model=AgentReportResponse)
def get_my_agent_report(
    report_id: int,
    current_user: User = Depends(get_optional_user),
    db: Session = Depends(get_db),
) -> AgentReportResponse:
    if current_user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail={"error": {"code": "not_authenticated", "message": "Login required"}})
    report = db.get(AgentReport, report_id)
    if report is None or report.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail={"error": {"code": "report_not_found", "message": "Report not found"}})
    return agent_report_response(report)
