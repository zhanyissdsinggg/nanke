from app.agent.gpt_search_prediction import GptSearchPredictionService
from app.connectors.tavily_search_client import WebSearchResult


class FakeWebSearchClient:
    def search(self, query: str, max_results: int = 8):
        assert "Argentina" in query
        return [WebSearchResult(title="Match preview", url="https://example.com/preview", content="External source confirms the matchup.")]


class EmptyWebSearchClient:
    def search(self, query: str, max_results: int = 8):
        return []


class SourcedClient:
    def generate_prediction(self, context: str) -> str:
        assert "Web search results" in context
        assert "https://example.com/preview" in context
        return """{
          "match": {"home_team": "Argentina", "away_team": "France", "competition": "FIFA World Cup", "kickoff_time": "2026-06-11T20:00:00Z"},
          "confirmed_facts": ["External source confirms the matchup."],
          "analysis": "Argentina have a midfield edge.",
          "recommendation": "Lean Argentina draw no bet.",
          "confidence": "Medium",
          "risk": "Lineups may change.",
          "data_limitations": [],
          "sources": [{"title": "Match preview", "url": "https://example.com/preview", "checked_at": "2026-06-04T00:00:00Z"}],
          "unavailable_reason": null
        }"""


class UnsourcedClient:
    def generate_prediction(self, context: str) -> str:
        return """{
          "match": {"home_team": "Argentina", "away_team": "France"},
          "confirmed_facts": [],
          "analysis": "Argentina have a midfield edge.",
          "recommendation": "Lean Argentina.",
          "confidence": "Low",
          "risk": "No sources.",
          "data_limitations": [],
          "sources": [],
          "unavailable_reason": null
        }"""


class PromptInstructionClient:
    def generate_prediction(self, context: str) -> str:
        assert "If a fixture is confirmed by the supplied search results" in context
        assert "return unavailable_reason as null" in context
        assert "put missing opponent data in data_limitations" in context
        return """{
          "match": {"home_team": "Argentina", "away_team": "Algeria", "competition": "2026 FIFA World Cup Group J", "kickoff_time": null},
          "confirmed_facts": ["External sources confirm Argentina vs Algeria."],
          "analysis": "Argentina have more current source coverage, while Algeria data is limited.",
          "recommendation": "Lean Argentina.",
          "confidence": "Low",
          "risk": "High",
          "data_limitations": ["Limited Algeria current-form data."],
          "sources": [{"title": "Match preview", "url": "https://example.com/preview", "checked_at": null}],
          "unavailable_reason": null
        }"""


def test_gpt_search_prediction_requires_configuration():
    result = GptSearchPredictionService(None, gpt_configured=False).predict("Predict Argentina vs France")

    assert not result.available
    assert result.unavailable_reason == "gpt_search_unavailable"


def test_gpt_search_prediction_requires_web_search_client():
    result = GptSearchPredictionService(SourcedClient(), gpt_configured=True).predict("Predict Argentina vs France")

    assert not result.available
    assert result.unavailable_reason == "web_search_unavailable"


def test_gpt_search_prediction_rejects_empty_web_results():
    result = GptSearchPredictionService(SourcedClient(), gpt_configured=True, web_search_client=EmptyWebSearchClient()).predict("Predict Argentina vs France")

    assert not result.available
    assert result.unavailable_reason == "web_search_no_results"


def test_gpt_search_prediction_parses_sourced_prediction():
    result = GptSearchPredictionService(SourcedClient(), gpt_configured=True, web_search_client=FakeWebSearchClient()).predict("Predict Argentina vs France")

    assert result.available
    assert result.match is not None
    assert result.match.home_team == "Argentina"
    assert result.confirmed_facts == ["External source confirms the matchup."]
    assert result.recommendation == "Lean Argentina draw no bet."
    assert result.sources[0].title == "Match preview"
    assert result.sources[0].url == "https://example.com/preview"


def test_gpt_search_prediction_prompt_keeps_confirmed_fixtures_prediction_ready():
    result = GptSearchPredictionService(PromptInstructionClient(), gpt_configured=True, web_search_client=FakeWebSearchClient()).predict("Predict Argentina vs Algeria")

    assert result.available
    assert result.match is not None
    assert result.match.away_team == "Algeria"
    assert result.confidence == "Low"


def test_gpt_search_prediction_rejects_unsourced_prediction():
    result = GptSearchPredictionService(UnsourcedClient(), gpt_configured=True, web_search_client=FakeWebSearchClient()).predict("Predict Argentina vs France")

    assert not result.available
    assert result.unavailable_reason == "insufficient_sourced_evidence"
    assert result.recommendation is None
    assert "External sources" in result.data_limitations[0]
