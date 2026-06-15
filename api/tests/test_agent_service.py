from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.agent.response_models import StructuredAgentResponse
from app.agent.gpt_search_prediction import GptSearchPredictionMatch, GptSearchPredictionResult
from app.agent.response_models import AgentSource
from app.db.database import Base
from app.db.models import AgentRun, User
from app.schemas.live import LiveFixture, LiveScore, LiveTeam
from app.schemas.schedule import ScheduleMatch
from app.services.agent_service import AgentService


class FakeLiveTools:
    def get_live_matches(self):
        return [
            LiveFixture(
                external_id="12345",
                competition="FIFA World Cup",
                season=2026,
                home_team=LiveTeam(name="Argentina"),
                away_team=LiveTeam(name="France"),
                status="2H",
                minute=67,
                score=LiveScore(home=1, away=1),
            )
        ]


class FakeScheduleTools:
    def get_today_schedule(self, date: str | None = None):
        return [
            ScheduleMatch(
                stage="Matchday 1",
                date="2026-06-11",
                time="13:00 UTC-6",
                home_team="Mexico",
                away_team="South Africa",
                group_name="Group A",
                venue="Mexico City",
            )
        ]


class FakeOrchestrator:
    def handle(self, message: str, conversation_id: str, db, user=None):
        return StructuredAgentResponse(
            type="gpt_search_prediction_unavailable",
            title="Sourced prediction is unavailable",
            summary="No reliable current source was found.",
            sources=[],
        )


class FakeGptPredictionService:
    def predict_fixture(self, fixture_id: str):
        assert fixture_id == "12345"
        return type(
            "GptPredictionResult",
            (),
            {
                "fixture": LiveFixture(
                    external_id="12345",
                    competition="FIFA World Cup",
                    season=2026,
                    home_team=LiveTeam(name="Argentina"),
                    away_team=LiveTeam(name="France"),
                    status="2H",
                    minute=67,
                    score=LiveScore(home=1, away=1),
                ),
                "prediction_text": "基于真实统计和 GPT 推理，阿根廷后续机会更高。",
                "sources": ["api-football", "openai-responses"],
            },
        )()


class FakeGptSearchPredictionService:
    def predict(self, query: str):
        assert query == "预测一下阿根廷这场最后谁赢"
        return GptSearchPredictionResult(
            match=GptSearchPredictionMatch(home_team="Argentina", away_team="France", competition="FIFA World Cup"),
            confirmed_facts=["Argentina and France were found in sourced match coverage."],
            analysis="Argentina have a narrow sourced edge.",
            recommendation="Lean Argentina draw no bet.",
            confidence="Medium",
            risk="Late team news can change the edge.",
            data_limitations=["Sources may update before kickoff."],
            sources=[AgentSource(title="Example preview", url="https://example.com/preview", tier=2)],
        )


def test_agent_answers_live_score_question_with_tool_data():
    service = AgentService(live_tools=FakeLiveTools(), schedule_tools=FakeScheduleTools())

    result = service.chat(conversation_id="conv-1", message="现在世界杯有哪些比赛？")

    assert result.answer_type == "live_score_query"
    assert "Argentina 1-1 France" in result.answer_markdown
    assert result.sources == ["api-football"]


def test_agent_answers_schedule_question_with_tool_data():
    service = AgentService(live_tools=FakeLiveTools(), schedule_tools=FakeScheduleTools())

    result = service.chat(conversation_id="conv-1", message="今天有哪些赛程？")

    assert result.answer_type == "today_schedule_query"
    assert "Mexico vs South Africa" in result.answer_markdown
    assert result.sources == ["openfootball"]


def test_agent_prediction_query_uses_natural_language_gpt_search_without_fixture_id():
    service = AgentService(
        live_tools=FakeLiveTools(),
        schedule_tools=FakeScheduleTools(),
        gpt_search_prediction_service=FakeGptSearchPredictionService(),
    )

    result = service.chat(conversation_id="conv-1", message="预测一下阿根廷这场最后谁赢")

    assert result.answer_type == "gpt_search_prediction"
    assert "Argentina have a narrow sourced edge" in result.answer_markdown
    assert "Lean Argentina draw no bet" in result.answer_markdown
    assert result.sources == ["Example preview"]


def test_agent_prediction_query_returns_unavailable_when_gpt_search_is_not_configured():
    service = AgentService(live_tools=FakeLiveTools(), schedule_tools=FakeScheduleTools())

    result = service.chat(conversation_id="conv-1", message="预测一下阿根廷这场最后谁赢")

    assert result.answer_type == "gpt_search_unavailable"
    assert "GPT search prediction is not configured" in result.answer_markdown
    assert "fixture_id" not in result.answer_markdown
    assert "API-Football" not in result.answer_markdown




def test_agent_service_records_orchestrator_response_for_operations_log():
    engine = create_engine("sqlite+pysqlite:///:memory:")
    Base.metadata.create_all(engine)
    session = sessionmaker(bind=engine)()
    user = User(email="fan@example.com", password_hash="hash")
    session.add(user)
    session.commit()
    service = AgentService(
        live_tools=FakeLiveTools(),
        schedule_tools=FakeScheduleTools(),
        orchestrator=FakeOrchestrator(),
    )

    result = service.chat(conversation_id="conv-ops", message="Predict Argentina vs France", db=session, user=user)

    run = session.query(AgentRun).one()
    assert result.answer_type == "gpt_search_prediction_unavailable"
    assert run.user_id == user.id
    assert run.conversation_id == "conv-ops"
    assert run.user_query == "Predict Argentina vs France"
    assert run.intent == "gpt_search_prediction_unavailable"
    assert run.final_answer == "No reliable current source was found."


def test_agent_prediction_query_with_fixture_id_uses_gpt_real_data_prediction():
    service = AgentService(
        live_tools=FakeLiveTools(),
        schedule_tools=FakeScheduleTools(),
        gpt_prediction_service=FakeGptPredictionService(),
    )

    result = service.chat(conversation_id="conv-1", message="预测 fixture_id=12345 谁赢")

    assert result.answer_type == "gpt_match_prediction"
    assert "Argentina vs France" in result.answer_markdown
    assert "阿根廷后续机会更高" in result.answer_markdown
    assert result.sources == ["api-football", "openai-responses"]
