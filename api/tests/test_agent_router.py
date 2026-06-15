from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.db.database import Base, get_db
from app.db.models import AgentReport, User
from app.main import app
from app.routers.agent import get_agent_service, get_optional_user
from app.schemas.agent import AgentChatResponse


class FakeAgentService:
    def chat(self, conversation_id: str, message: str):
        assert conversation_id == "conv-1"
        assert message == "现在世界杯有哪些比赛？"
        return AgentChatResponse(
            answer_markdown="当前正在进行的世界杯比赛：\n- Argentina 1-1 France，67' 2H",
            answer_type="live_score_query",
            sources=["api-football"],
        )


def test_agent_chat_endpoint_returns_answer():
    app.dependency_overrides[get_agent_service] = lambda: FakeAgentService()
    client = TestClient(app)

    response = client.post(
        "/api/agent/chat",
        json={"conversation_id": "conv-1", "message": "现在世界杯有哪些比赛？"},
    )

    app.dependency_overrides.clear()
    assert response.status_code == 200
    assert response.json()["answer_type"] == "live_score_query"
    assert "Argentina 1-1 France" in response.json()["answer_markdown"]


def test_agent_chat_endpoint_is_rate_limited():
    app.dependency_overrides[get_agent_service] = lambda: FakeAgentService()
    client = TestClient(app)

    responses = [
        client.post(
            "/api/agent/chat",
            json={"conversation_id": "conv-1", "message": "现在世界杯有哪些比赛？"},
        )
        for _ in range(31)
    ]

    app.dependency_overrides.clear()
    assert responses[-1].status_code == 429
    assert responses[-1].json()["error"]["code"] == "rate_limit_exceeded"


def test_agent_reports_list_returns_current_user_reports():
    app.dependency_overrides.clear()
    engine = create_engine(
        "sqlite+pysqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)
    session = sessionmaker(bind=engine)()
    user = User(email="fan@example.com", password_hash="hash")
    other_user = User(email="other@example.com", password_hash="hash")
    session.add_all([user, other_user])
    session.commit()
    session.add_all(
        [
            AgentReport(
                user_id=user.id,
                conversation_id="conv-1",
                user_query="Predict Argentina vs France",
                title="Professional report",
                summary="Argentina preview",
                content_markdown="## Professional report",
                sources=["GPT external search"],
            ),
            AgentReport(
                user_id=other_user.id,
                conversation_id="conv-2",
                user_query="Predict Brazil vs Spain",
                title="Other report",
                summary="Other preview",
                content_markdown="## Other report",
                sources=[],
            ),
        ]
    )
    session.commit()

    def override_db():
        yield session

    app.dependency_overrides[get_db] = override_db
    app.dependency_overrides[get_optional_user] = lambda: user
    client = TestClient(app)

    response = client.get("/api/agent/reports")

    app.dependency_overrides.clear()
    assert response.status_code == 200
    assert len(response.json()["reports"]) == 1
    assert response.json()["reports"][0]["summary"] == "Argentina preview"
