import respx
from fastapi.testclient import TestClient
from httpx import Response
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.config import settings
from app.db.database import Base, get_db
from app.db.models import AgentReport, AgentRun, Order, OrderStatus, ProductType, User, UserRole
from app.main import app
from app.schemas.auth import PublicUser
from app.security import require_staff


@respx.mock
def test_staff_can_view_operations_health(monkeypatch):
    monkeypatch.setattr(settings, "api_football_base_url", "https://example.com")
    monkeypatch.setattr(settings, "api_football_key", "secret")
    monkeypatch.setattr(settings, "openai_api_key", "gpt-secret")
    monkeypatch.setattr(settings, "openai_base_url", "https://gpt.example.com/v1")
    monkeypatch.setattr(settings, "openai_model", "gpt-test")
    monkeypatch.setattr(settings, "tavily_api_key", "tavily-secret")
    monkeypatch.setattr(settings, "tavily_base_url", "https://tavily.example.com")
    app.dependency_overrides[require_staff] = lambda: PublicUser(
        id=2, email="ops@example.com", role="operator", is_active=True
    )
    respx.get("https://example.com/status").mock(
        return_value=Response(
            200,
            json={
                "response": {
                    "account": {"email": "ops@example.com"},
                    "subscription": {"plan": "Free", "active": True, "end": "2027-06-03T00:00:00+00:00"},
                    "requests": {"current": 12, "limit_day": 100},
                }
            },
        )
    )
    client = TestClient(app)

    response = client.get("/api/admin/operations/health")

    app.dependency_overrides.clear()
    assert response.status_code == 200
    sources = {source["name"]: source for source in response.json()["data_sources"]}
    source = sources["api-football"]
    assert source["configured"] is True
    assert source["available"] is True
    assert source["account"]["email"] == "ops@example.com"
    assert source["subscription"]["plan"] == "Free"
    assert source["requests"]["limit_day"] == 100
    assert sources["openai-compatible-gpt"]["configured"] is True
    assert sources["openai-compatible-gpt"]["base_url"] == "https://gpt.example.com/v1"
    assert sources["openai-compatible-gpt"]["subscription"]["plan"] == "gpt-test"
    assert sources["tavily-search"]["configured"] is True
    assert sources["tavily-search"]["base_url"] == "https://tavily.example.com"


@respx.mock
def test_operations_health_marks_unconfigured_gpt_and_tavily(monkeypatch):
    monkeypatch.setattr(settings, "api_football_base_url", "https://example.com")
    monkeypatch.setattr(settings, "api_football_key", "secret")
    monkeypatch.setattr(settings, "openai_api_key", "")
    monkeypatch.setattr(settings, "tavily_api_key", "")
    app.dependency_overrides[require_staff] = lambda: PublicUser(
        id=2, email="ops@example.com", role="operator", is_active=True
    )
    respx.get("https://example.com/status").mock(return_value=Response(200, json={"response": {}}))
    client = TestClient(app)

    response = client.get("/api/admin/operations/health")

    app.dependency_overrides.clear()
    assert response.status_code == 200
    sources = {source["name"]: source for source in response.json()["data_sources"]}
    assert sources["openai-compatible-gpt"]["configured"] is False
    assert sources["openai-compatible-gpt"]["available"] is False
    assert sources["openai-compatible-gpt"]["error"] == "OPENAI_API_KEY is not configured"
    assert sources["tavily-search"]["configured"] is False
    assert sources["tavily-search"]["available"] is False
    assert sources["tavily-search"]["error"] == "TAVILY_API_KEY is not configured"


def test_operations_health_requires_staff():
    client = TestClient(app)

    response = client.get("/api/admin/operations/health")

    assert response.status_code == 401


def test_staff_can_view_operations_overview():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine)
    session = Session()
    user = User(email="fan@example.com", password_hash="hash", role=UserRole.USER, is_active=True)
    session.add(user)
    session.commit()
    session.add_all(
        [
            Order(user_id=user.id, product_type=ProductType.SUBSCRIPTION_PLAN, product_id=1, status=OrderStatus.PAID, amount_cents=9900),
            Order(user_id=user.id, product_type=ProductType.SUBSCRIPTION_PLAN, product_id=2, status=OrderStatus.PENDING, amount_cents=19900),
            AgentRun(user_id=user.id, conversation_id="conv-1", user_query="Find live matches", intent="find_matches", tools_called=["match_discovery"], final_answer="Found matches"),
            AgentReport(user_id=user.id, conversation_id="conv-1", user_query="Predict fixture", title="Professional report", summary="Report summary", content_markdown="## Report", sources=[]),
        ]
    )
    session.commit()

    def override_db():
        yield session

    app.dependency_overrides[get_db] = override_db
    app.dependency_overrides[require_staff] = lambda: PublicUser(id=2, email="ops@example.com", role="operator", is_active=True)
    client = TestClient(app)

    response = client.get("/api/admin/operations/overview")

    app.dependency_overrides.clear()
    assert response.status_code == 200
    payload = response.json()
    metrics = {metric["label"]: metric["value"] for metric in payload["metrics"]}
    assert metrics["Users"] == 1
    assert metrics["Paid orders"] == 1
    assert metrics["Pending orders"] == 1
    assert metrics["Agent runs"] == 1
    assert metrics["Professional reports"] == 1
    assert payload["recent_reports"][0]["title"] == "Professional report"


def test_staff_can_view_operations_lists():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine)
    session = Session()
    user = User(email="fan@example.com", password_hash="hash", role=UserRole.USER, is_active=True)
    session.add(user)
    session.commit()
    session.add_all(
        [
            Order(user_id=user.id, product_type=ProductType.SUBSCRIPTION_PLAN, product_id=1, status=OrderStatus.PAID, amount_cents=9900),
            AgentRun(user_id=user.id, conversation_id="conv-1", user_query="Find live matches", intent="find_matches", tools_called=["match_discovery"], final_answer="Found matches"),
            AgentReport(user_id=user.id, conversation_id="conv-1", user_query="Predict fixture", title="Professional report", summary="Report summary", content_markdown="## Report", sources=[]),
        ]
    )
    session.commit()

    def override_db():
        yield session

    app.dependency_overrides[get_db] = override_db
    app.dependency_overrides[require_staff] = lambda: PublicUser(id=2, email="ops@example.com", role="operator", is_active=True)
    client = TestClient(app)

    users = client.get("/api/admin/operations/users")
    orders = client.get("/api/admin/operations/orders")
    reports = client.get("/api/admin/operations/reports")
    runs = client.get("/api/admin/operations/agent-runs")
    filtered_runs = client.get("/api/admin/operations/agent-runs?intent=find_matches&search=live")

    assert users.status_code == 200
    assert users.json()["users"][0]["email"] == "fan@example.com"
    assert orders.status_code == 200
    assert orders.json()["orders"][0]["status"] == "paid"
    assert reports.status_code == 200
    assert reports.json()["reports"][0]["title"] == "Professional report"
    report_id = reports.json()["reports"][0]["id"]
    report_detail = client.get(f"/api/admin/operations/reports/{report_id}")
    assert report_detail.status_code == 200
    assert report_detail.json()["content_markdown"] == "## Report"
    assert report_detail.json()["user_query"] == "Predict fixture"
    assert runs.status_code == 200
    assert runs.json()["agent_runs"][0]["user_query"] == "Find live matches"
    assert runs.json()["agent_runs"][0]["tools_called"] == ["match_discovery"]
    assert filtered_runs.status_code == 200
    assert len(filtered_runs.json()["agent_runs"]) == 1
    run_id = runs.json()["agent_runs"][0]["id"]
    run_detail = client.get(f"/api/admin/operations/agent-runs/{run_id}")
    assert run_detail.status_code == 200
    assert run_detail.json()["conversation_id"] == "conv-1"

    app.dependency_overrides.clear()