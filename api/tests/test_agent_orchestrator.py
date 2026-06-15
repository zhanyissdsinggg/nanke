from types import SimpleNamespace

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.agent.access_policy import AgentAccess
from app.agent.external_search import AgentExternalSearch
from app.agent.gpt_search_prediction import GptSearchPredictionService
from app.agent.intent_parser import AgentIntentParser
from app.agent.match_discovery import DiscoveredMatch, MatchDiscoveryResult
from app.agent.orchestrator import AgentOrchestrator
from app.connectors.tavily_search_client import WebSearchResult
from app.db.database import Base
from app.db.models import AgentReport, Order, OrderStatus, ProductType, User


class StubFixturePredictionService:
    def predict_fixture(self, fixture_id: str, db=None):
        assert fixture_id == "12345"
        return SimpleNamespace(
            fixture=SimpleNamespace(
                external_id="12345",
                competition="FIFA World Cup",
                home_team=SimpleNamespace(name="Argentina"),
                away_team=SimpleNamespace(name="France"),
            ),
            statistics=[
                SimpleNamespace(team_name="Argentina", total_shots=12, possession_pct=55),
                SimpleNamespace(team_name="France", total_shots=9, possession_pct=45),
            ],
            prediction_text="Argentina have the verified statistical edge.",
            sources=["api-football", "openai-responses"],
        )


class StubSearchClient:
    def generate_prediction(self, context: str) -> str:
        return """{
          "facts": ["Argentina have recently created more shots on target than France.", "France are missing one starting defender."],
          "analysis": "Argentina's chance quality and healthier midfield make them slightly stronger, but France remain dangerous in transition.",
          "recommendation": "Lean Argentina draw no bet rather than a full-time moneyline.",
          "confidence": "Medium",
          "risk": "France counter-attacks and late lineup news can materially change the edge.",
          "sources": ["GPT external search"]
        }"""


class StubWebSearchClient:
    def search(self, query: str, max_results: int = 8):
        return [WebSearchResult(title="Example match preview", url="https://example.com/preview", content="Argentina and France are listed in external match previews.")]


class StubGptSearchPredictionClient:
    def generate_prediction(self, context: str) -> str:
        return """{
          "match": {"home_team": "Argentina", "away_team": "France", "competition": "FIFA World Cup", "kickoff_time": "2026-06-11T20:00:00Z"},
          "confirmed_facts": ["Argentina and France are listed in external match previews.", "France have transition threat noted in external coverage."],
          "analysis": "Argentina have a small midfield control edge, while France carry higher transition risk.",
          "recommendation": "Lean Argentina draw no bet.",
          "confidence": "Medium",
          "risk": "Lineups and late injuries can change the edge.",
          "data_limitations": ["Public sources may update before kickoff."],
          "sources": [{"title": "Example match preview", "url": "https://example.com/preview", "checked_at": "2026-06-04T00:00:00Z"}],
          "unavailable_reason": null
        }"""


class UnavailableGptSearchPredictionClient:
    def generate_prediction(self, context: str) -> str:
        return """{
          "match": null,
          "confirmed_facts": [],
          "analysis": "Could not verify enough sources.",
          "recommendation": null,
          "confidence": null,
          "risk": "No reliable current source was found.",
          "data_limitations": ["No reliable current source found"],
          "sources": [],
          "unavailable_reason": "no_reliable_sources"
        }"""


class FreeAccessPolicy:
    def access_for_user(self, db, user):
        return AgentAccess(tier="free", free_messages_remaining=4)

    def can_use_agent(self, access):
        return True

    def can_view_recommendation(self, access):
        return False

    def record_successful_free_message(self, *args, **kwargs):
        pass


class ProAccessPolicy(FreeAccessPolicy):
    def access_for_user(self, db, user):
        return AgentAccess(tier="pro", free_messages_remaining=None)

    def can_view_recommendation(self, access):
        return True


class StubMatchDiscovery:
    def discover(self, query: str):
        return MatchDiscoveryResult(
            matches=[
                DiscoveredMatch(
                    match_key="api-football:12345",
                    fixture_id="12345",
                    home_team="Argentina",
                    away_team="France",
                    competition="FIFA World Cup",
                    kickoff_time=None,
                    status="NS",
                    readiness="ready",
                    missing_data=[],
                    sources=[],
                )
            ]
        )


class PartialMatchDiscovery:
    def discover(self, query: str):
        return MatchDiscoveryResult(
            matches=[
                DiscoveredMatch(
                    match_key="api-football:12345",
                    fixture_id="12345",
                    home_team="Argentina",
                    away_team="France",
                    competition="FIFA World Cup",
                    kickoff_time=None,
                    status="NS",
                    readiness="partial",
                    missing_data=["team statistics"],
                    sources=[],
                )
            ]
        )


def test_free_agent_prediction_hides_recommendation():
    orchestrator = AgentOrchestrator(
        intent_parser=AgentIntentParser(),
        external_search=AgentExternalSearch(StubSearchClient(), gpt_configured=True),
        access_policy=FreeAccessPolicy(),
    )

    response = orchestrator.handle("Predict fixture_id=12345 Argentina vs France", conversation_id="conv-1", db=None, user=SimpleNamespace(id=1))

    assert response.type == "match_preview"
    assert response.locked is True
    assert response.free_messages_remaining == 4
    assert any(card.title == "Facts" for card in response.cards)
    assert any(card.title == "Analysis preview" for card in response.cards)
    assert all(card.title != "Recommendation" for card in response.cards)
    assert "Lean Argentina" not in response.to_markdown()


def test_pro_agent_prediction_returns_recommendation_confidence_and_risk():
    orchestrator = AgentOrchestrator(
        intent_parser=AgentIntentParser(),
        external_search=AgentExternalSearch(StubSearchClient(), gpt_configured=True),
        access_policy=ProAccessPolicy(),
    )

    response = orchestrator.handle("Predict fixture_id=12345 Argentina vs France", conversation_id="conv-1", db=None, user=SimpleNamespace(id=1))

    assert response.type == "report_unlocked"
    assert response.locked is False
    assert any(card.title == "Recommendation" for card in response.cards)
    assert any(card.title == "Confidence and risk" for card in response.cards)
    assert "Lean Argentina draw no bet" in response.to_markdown()
    assert "Medium" in response.to_markdown()


def test_pro_agent_prediction_persists_report_and_returns_action():
    engine = create_engine("sqlite+pysqlite:///:memory:")
    Base.metadata.create_all(engine)
    session = sessionmaker(bind=engine)()
    user = User(email="pro@example.com", password_hash="hash")
    session.add(user)
    session.commit()
    session.add(
        Order(
            user_id=user.id,
            product_type=ProductType.SUBSCRIPTION_PLAN,
            product_id=1,
            status=OrderStatus.PAID,
            amount_cents=1900,
        )
    )
    session.commit()
    orchestrator = AgentOrchestrator(
        intent_parser=AgentIntentParser(),
        external_search=AgentExternalSearch(StubSearchClient(), gpt_configured=True),
        access_policy=ProAccessPolicy(),
    )

    response = orchestrator.handle("Predict fixture_id=12345 Argentina vs France", conversation_id="conv-1", db=session, user=user)

    saved = session.query(AgentReport).one()
    assert response.report_id == saved.id
    assert saved.user_id == user.id
    assert "Lean Argentina draw no bet" in saved.content_markdown
    assert any(action.href == f"/report/{saved.id}" for action in response.actions)


def test_agent_orchestrator_returns_match_discovery_cards():
    orchestrator = AgentOrchestrator(
        intent_parser=AgentIntentParser(),
        external_search=AgentExternalSearch(StubSearchClient(), gpt_configured=True),
        access_policy=FreeAccessPolicy(),
        match_discovery=StubMatchDiscovery(),
    )

    response = orchestrator.handle("Find prediction-ready matches today", conversation_id="conv-1", db=None, user=SimpleNamespace(id=1))

    assert response.type == "match_discovery"
    assert response.title == "Prediction-ready match candidates"
    assert response.cards[0].title == "Argentina vs France"
    assert response.cards[0].items[1].value == "Ready"
    assert response.cards[0].actions[0].fixture_id == "12345"
    assert response.cards[0].actions[0].message == "Predict fixture_id=12345"


def test_agent_orchestrator_does_not_offer_report_for_partial_match_discovery():
    orchestrator = AgentOrchestrator(
        intent_parser=AgentIntentParser(),
        external_search=AgentExternalSearch(StubSearchClient(), gpt_configured=True),
        access_policy=FreeAccessPolicy(),
        match_discovery=PartialMatchDiscovery(),
    )

    response = orchestrator.handle("Find prediction-ready matches today", conversation_id="conv-1", db=None, user=SimpleNamespace(id=1))

    assert response.type == "match_discovery"
    assert response.title == "Real matches found, data still incomplete"
    assert response.cards[0].items[1].value == "Data incomplete"
    assert response.cards[0].actions == []
    assert response.actions == []


def test_generate_report_requires_verified_fixture_when_gpt_search_prediction_is_not_configured():
    orchestrator = AgentOrchestrator(
        intent_parser=AgentIntentParser(),
        external_search=AgentExternalSearch(StubSearchClient(), gpt_configured=True),
        access_policy=ProAccessPolicy(),
        match_discovery=StubMatchDiscovery(),
    )

    response = orchestrator.handle("Predict Argentina vs France", conversation_id="conv-1", db=None, user=SimpleNamespace(id=1))

    assert response.type == "match_selection_required"
    assert response.title == "Choose a verified real match"
    assert response.cards[0].actions[0].message == "Predict fixture_id=12345"
    assert "Lean Argentina" not in response.to_markdown()


def test_generate_report_with_natural_language_uses_gpt_search_prediction():
    orchestrator = AgentOrchestrator(
        intent_parser=AgentIntentParser(),
        external_search=AgentExternalSearch(StubSearchClient(), gpt_configured=True),
        access_policy=ProAccessPolicy(),
        match_discovery=StubMatchDiscovery(),
        gpt_search_prediction_service=GptSearchPredictionService(StubGptSearchPredictionClient(), gpt_configured=True, web_search_client=StubWebSearchClient()),
    )

    response = orchestrator.handle("Predict Argentina vs France", conversation_id="conv-1", db=None, user=SimpleNamespace(id=1))

    assert response.type == "gpt_search_report"
    assert response.locked is False
    assert response.cards[0].title == "Verified match"
    assert response.cards[1].title == "Confirmed facts"
    assert any(card.title == "Recommendation" for card in response.cards)
    assert "Lean Argentina draw no bet" in response.to_markdown()
    assert response.source_labels() == ["Example match preview"]


def test_free_natural_language_prediction_points_unlock_action_to_checkout():
    orchestrator = AgentOrchestrator(
        intent_parser=AgentIntentParser(),
        external_search=AgentExternalSearch(StubSearchClient(), gpt_configured=True),
        access_policy=FreeAccessPolicy(),
        match_discovery=StubMatchDiscovery(),
        gpt_search_prediction_service=GptSearchPredictionService(StubGptSearchPredictionClient(), gpt_configured=True, web_search_client=StubWebSearchClient()),
    )

    response = orchestrator.handle("Predict Argentina vs France", conversation_id="conv-1", db=None, user=SimpleNamespace(id=1))

    assert response.type == "gpt_search_preview"
    assert response.locked is True
    assert response.actions[0].href == "/checkout?product=premium-predictions"


def test_predict_todays_best_match_uses_gpt_search_prediction_instead_of_match_discovery():
    orchestrator = AgentOrchestrator(
        intent_parser=AgentIntentParser(),
        external_search=AgentExternalSearch(StubSearchClient(), gpt_configured=True),
        access_policy=ProAccessPolicy(),
        match_discovery=StubMatchDiscovery(),
        gpt_search_prediction_service=GptSearchPredictionService(StubGptSearchPredictionClient(), gpt_configured=True, web_search_client=StubWebSearchClient()),
    )

    response = orchestrator.handle("Predict today's best football match with current external sources", conversation_id="conv-1", db=None, user=SimpleNamespace(id=1))

    assert response.type == "gpt_search_report"
    assert "Lean Argentina draw no bet" in response.to_markdown()


def test_generate_report_with_natural_language_returns_unavailable_without_sources():
    orchestrator = AgentOrchestrator(
        intent_parser=AgentIntentParser(),
        external_search=AgentExternalSearch(StubSearchClient(), gpt_configured=True),
        access_policy=ProAccessPolicy(),
        match_discovery=StubMatchDiscovery(),
        gpt_search_prediction_service=GptSearchPredictionService(UnavailableGptSearchPredictionClient(), gpt_configured=True, web_search_client=StubWebSearchClient()),
    )

    response = orchestrator.handle("Predict Argentina vs France", conversation_id="conv-1", db=None, user=SimpleNamespace(id=1))

    assert response.type == "gpt_search_prediction_unavailable"
    assert response.title == "Sourced prediction is unavailable"
    assert "no_reliable_sources" in response.to_markdown()
    assert any(card.title == "Try a more specific request" for card in response.cards)
    assert any(action.message == "Find live matches" for action in response.actions)
    assert any(action.message == "Predict today's best football match with current external sources" for action in response.actions)
    assert "Lean Argentina" not in response.to_markdown()
def test_generate_report_with_fixture_id_uses_verified_fixture_prediction_service():
    orchestrator = AgentOrchestrator(
        intent_parser=AgentIntentParser(),
        external_search=AgentExternalSearch(StubSearchClient(), gpt_configured=True),
        access_policy=ProAccessPolicy(),
        match_discovery=StubMatchDiscovery(),
        gpt_prediction_service=StubFixturePredictionService(),
    )

    response = orchestrator.handle("Predict fixture_id=12345", conversation_id="conv-1", db=None, user=SimpleNamespace(id=1))

    assert response.type == "report_unlocked"
    assert response.cards[0].title == "Verified fixture"
    assert "Argentina have the verified statistical edge" in response.to_markdown()
    assert response.source_labels() == ["api-football", "openai-responses"]
