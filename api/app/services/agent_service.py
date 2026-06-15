import re
from typing import Protocol

from app.agent.orchestrator import AgentOrchestrator
from app.agent.gpt_search_prediction import GptSearchPredictionResult
from app.db.models import AgentRun
from app.schemas.agent import AgentChatResponse
from app.schemas.gpt_prediction import GptMatchPredictionResponse
from app.schemas.live import LiveFixture
from app.schemas.schedule import ScheduleMatch


class LiveToolsLike(Protocol):
    def get_live_matches(self) -> list[LiveFixture]: ...


class ScheduleToolsLike(Protocol):
    def get_today_schedule(self, date: str | None = None) -> list[ScheduleMatch]: ...


class GptPredictionServiceLike(Protocol):
    def predict_fixture(self, fixture_id: str) -> GptMatchPredictionResponse: ...


class GptSearchPredictionServiceLike(Protocol):
    def predict(self, query: str) -> GptSearchPredictionResult: ...


class AgentService:
    SCHEDULE_KEYWORDS = ["赛程", "今天", "明天", "什么时候踢"]
    PREDICTION_KEYWORDS = ["预测", "谁赢", "胜率", "概率", "更可能"]

    def __init__(
        self,
        live_tools: LiveToolsLike,
        schedule_tools: ScheduleToolsLike,
        gpt_prediction_service: GptPredictionServiceLike | None = None,
        gpt_search_prediction_service: GptSearchPredictionServiceLike | None = None,
        orchestrator: AgentOrchestrator | None = None,
    ) -> None:
        self.live_tools = live_tools
        self.schedule_tools = schedule_tools
        self.gpt_prediction_service = gpt_prediction_service
        self.gpt_search_prediction_service = gpt_search_prediction_service
        self.orchestrator = orchestrator

    def chat(self, conversation_id: str, message: str, db=None, user=None) -> AgentChatResponse:
        if self.orchestrator is not None:
            response = self.orchestrator.handle(message, conversation_id=conversation_id, db=db, user=user)
            agent_response = AgentChatResponse(
                answer_markdown=response.to_markdown(),
                answer_type=response.type,
                sources=response.source_labels(),
                title=response.title,
                summary=response.summary,
                free_messages_remaining=response.free_messages_remaining,
                report_id=response.report_id,
                locked=response.locked,
                access_tier=response.access_tier,
                cards=[card.model_dump() for card in response.cards],
                actions=[action.model_dump() for action in response.actions],
            )
            if db is not None:
                db.add(
                    AgentRun(
                        user_id=user.id if user is not None else None,
                        conversation_id=conversation_id,
                        user_query=message,
                        intent=response.type,
                        tools_called=response.source_labels(),
                        final_answer=response.summary,
                    )
                )
                db.commit()
            return agent_response

        if self._is_prediction_query(message):
            return self._prediction_answer(message)

        if self._is_schedule_query(message):
            matches = self.schedule_tools.get_today_schedule()
            lines = [
                f"- {match.home_team} vs {match.away_team}，{match.date} {match.time or ''}".rstrip()
                for match in matches
            ]
            return AgentChatResponse(
                answer_markdown="今天的世界杯赛程：\n" + "\n".join(lines),
                answer_type="today_schedule_query",
                sources=["openfootball"],
            )

        return self._live_score_answer()

    def _is_prediction_query(self, message: str) -> bool:
        return any(keyword in message for keyword in self.PREDICTION_KEYWORDS)

    def _is_schedule_query(self, message: str) -> bool:
        return any(keyword in message for keyword in self.SCHEDULE_KEYWORDS)

    def _prediction_answer(self, message: str) -> AgentChatResponse:
        fixture_id = _extract_fixture_id(message)
        if fixture_id and self.gpt_prediction_service is not None:
            prediction = self.gpt_prediction_service.predict_fixture(fixture_id)
            fixture = prediction.fixture
            return AgentChatResponse(
                answer_markdown=(
                    f"{fixture.home_team.name} vs {fixture.away_team.name}\n\n"
                    f"{prediction.prediction_text}"
                ),
                answer_type="gpt_match_prediction",
                sources=prediction.sources,
            )

        if self.gpt_search_prediction_service is None:
            return AgentChatResponse(
                answer_markdown="GPT search prediction is not configured. Please retry after the prediction service is available.",
                answer_type="gpt_search_unavailable",
                sources=[],
            )

        prediction = self.gpt_search_prediction_service.predict(message)
        if not prediction.available:
            return AgentChatResponse(
                answer_markdown=prediction.unavailable_reason or "GPT search prediction is unavailable.",
                answer_type="gpt_search_prediction_unavailable",
                sources=[source.title for source in prediction.sources],
            )

        match_line = ""
        if prediction.match is not None:
            match_line = f"{prediction.match.home_team} vs {prediction.match.away_team}\n\n"
        sections = [
            f"{match_line}{prediction.analysis}",
            f"Recommendation: {prediction.recommendation}" if prediction.recommendation else "",
            f"Confidence: {prediction.confidence}" if prediction.confidence else "",
            f"Risk: {prediction.risk}" if prediction.risk else "",
        ]
        return AgentChatResponse(
            answer_markdown="\n\n".join(section for section in sections if section),
            answer_type="gpt_search_prediction",
            sources=[source.title for source in prediction.sources],
        )

    def _live_score_answer(self) -> AgentChatResponse:
        fixtures = self.live_tools.get_live_matches()
        if not fixtures:
            answer_markdown = "当前没有正在进行的世界杯比赛。"
        else:
            lines = [
                f"- {fixture.home_team.name} {fixture.score.home or 0}-{fixture.score.away or 0} {fixture.away_team.name}，{fixture.minute or 0}' {fixture.status}"
                for fixture in fixtures
            ]
            answer_markdown = "当前进行中的世界杯比赛：\n" + "\n".join(lines)

        return AgentChatResponse(
            answer_markdown=answer_markdown,
            answer_type="live_score_query",
            sources=["api-football"],
        )


def _extract_fixture_id(message: str) -> str | None:
    match = re.search(r"\bfixture_id\s*[:=]\s*(\d+)\b", message, flags=re.IGNORECASE)
    return match.group(1) if match else None
