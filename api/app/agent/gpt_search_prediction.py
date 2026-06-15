from __future__ import annotations

from dataclasses import dataclass
import json
from typing import Protocol

from app.agent.response_models import AgentSource
from app.connectors.tavily_search_client import WebSearchResult


class GptSearchPredictionClient(Protocol):
    def generate_prediction(self, context: str) -> str: ...


class WebSearchClient(Protocol):
    def search(self, query: str, max_results: int = 8) -> list[WebSearchResult]: ...


@dataclass(frozen=True)
class GptSearchPredictionMatch:
    home_team: str
    away_team: str
    competition: str | None = None
    kickoff_time: str | None = None


@dataclass(frozen=True)
class GptSearchPredictionResult:
    match: GptSearchPredictionMatch | None
    confirmed_facts: list[str]
    analysis: str
    recommendation: str | None
    confidence: str | None
    risk: str | None
    data_limitations: list[str]
    sources: list[AgentSource]
    unavailable_reason: str | None = None

    @property
    def available(self) -> bool:
        return self.unavailable_reason is None


class GptSearchPredictionService:
    def __init__(self, gpt_client: GptSearchPredictionClient | None, gpt_configured: bool, web_search_client: WebSearchClient | None = None) -> None:
        self.gpt_client = gpt_client
        self.gpt_configured = gpt_configured
        self.web_search_client = web_search_client

    def predict(self, query: str) -> GptSearchPredictionResult:
        if not self.gpt_configured or self.gpt_client is None:
            return GptSearchPredictionResult(
                match=None,
                confirmed_facts=[],
                analysis="",
                recommendation=None,
                confidence=None,
                risk=None,
                data_limitations=[],
                sources=[],
                unavailable_reason="gpt_search_unavailable",
            )

        if self.web_search_client is None:
            return GptSearchPredictionResult(
                match=None,
                confirmed_facts=[],
                analysis="",
                recommendation=None,
                confidence=None,
                risk=None,
                data_limitations=["Web search provider is not configured"],
                sources=[],
                unavailable_reason="web_search_unavailable",
            )

        search_results: list[WebSearchResult] = []
        if self.web_search_client is not None:
            try:
                search_results = self.web_search_client.search(self._search_query(query), max_results=8)
            except Exception as exc:
                return GptSearchPredictionResult(
                    match=None,
                    confirmed_facts=[],
                    analysis="",
                    recommendation=None,
                    confidence=None,
                    risk=None,
                    data_limitations=[],
                    sources=[],
                    unavailable_reason=f"web_search_failed: {str(exc)[:240] or exc.__class__.__name__}",
                )
        if self.web_search_client is not None and not search_results:
            return GptSearchPredictionResult(
                match=None,
                confirmed_facts=[],
                analysis="",
                recommendation=None,
                confidence=None,
                risk=None,
                data_limitations=["Web search returned no usable results"],
                sources=[],
                unavailable_reason="web_search_no_results",
            )

        prompt = (
            "You are a football prediction analyst. Use ONLY the web search results provided below as factual evidence. "
            "Do not use memory to add facts. Do not invent sources, injuries, odds, statistics, kickoff times, or fixtures. "
            "If the supplied search results are insufficient or irrelevant, return unavailable_reason. "
            "If a fixture is confirmed by the supplied search results and at least one source-backed fact is available, "
            "return unavailable_reason as null, keep confidence low when needed, and put missing opponent data in data_limitations. "
            "Return strict JSON only with this schema: "
            "{match:{home_team:string,away_team:string,competition:string|null,kickoff_time:string|null}|null,"
            "confirmed_facts:string[],analysis:string,recommendation:string|null,confidence:string|null,risk:string|null,"
            "data_limitations:string[],sources:[{title:string,url:string|null,checked_at:string|null}],unavailable_reason:string|null}. "
            "confirmed_facts must be traceable to the supplied search results. sources must be selected from the supplied search results. "
            "recommendation should be null when sources are insufficient. "
            f"User request: {query}\n\nWeb search results:\n{self._format_search_results(search_results)}"
        )
        try:
            raw = self.gpt_client.generate_prediction(prompt)
        except Exception as exc:
            return GptSearchPredictionResult(
                match=None,
                confirmed_facts=[],
                analysis="",
                recommendation=None,
                confidence=None,
                risk=None,
                data_limitations=[],
                sources=[],
                unavailable_reason=f"gpt_search_failed: {str(exc)[:240] or exc.__class__.__name__}",
            )
        return self._parse_result(raw)

    def _parse_result(self, raw: str) -> GptSearchPredictionResult:
        try:
            payload = json.loads(raw)
        except json.JSONDecodeError:
            return GptSearchPredictionResult(
                match=None,
                confirmed_facts=[],
                analysis=raw.strip(),
                recommendation=None,
                confidence=None,
                risk="The model returned unstructured text, so it cannot be treated as a sourced prediction.",
                data_limitations=["Structured source separation unavailable"],
                sources=[],
                unavailable_reason="gpt_search_unstructured_response",
            )

        unavailable_reason = self._optional_string(payload.get("unavailable_reason"))
        sources = self._sources(payload.get("sources"))
        confirmed_facts = self._string_list(payload.get("confirmed_facts"))
        match = self._match(payload.get("match"))
        analysis = self._optional_string(payload.get("analysis")) or "No analysis returned."
        recommendation = self._optional_string(payload.get("recommendation"))
        confidence = self._optional_string(payload.get("confidence"))
        risk = self._optional_string(payload.get("risk"))
        data_limitations = self._string_list(payload.get("data_limitations"))

        if unavailable_reason:
            return GptSearchPredictionResult(
                match=match,
                confirmed_facts=confirmed_facts,
                analysis=analysis,
                recommendation=None,
                confidence=confidence,
                risk=risk,
                data_limitations=data_limitations,
                sources=sources,
                unavailable_reason=unavailable_reason,
            )
        if not sources or not confirmed_facts:
            return GptSearchPredictionResult(
                match=match,
                confirmed_facts=confirmed_facts,
                analysis=analysis,
                recommendation=None,
                confidence=confidence,
                risk=risk,
                data_limitations=data_limitations or ["External sources or confirmed facts were insufficient"],
                sources=sources,
                unavailable_reason="insufficient_sourced_evidence",
            )
        return GptSearchPredictionResult(
            match=match,
            confirmed_facts=confirmed_facts,
            analysis=analysis,
            recommendation=recommendation,
            confidence=confidence,
            risk=risk,
            data_limitations=data_limitations,
            sources=sources,
        )

    def _search_query(self, query: str) -> str:
        return f"football match prediction current sources injuries lineup odds form {query}"[:400]

    def _format_search_results(self, results: list[WebSearchResult]) -> str:
        if not results:
            return "No web search results supplied."
        lines: list[str] = []
        for index, result in enumerate(results, start=1):
            lines.append(f"[{index}] Title: {result.title}")
            lines.append(f"URL: {result.url}")
            if result.published_at:
                lines.append(f"Published: {result.published_at}")
            lines.append(f"Content: {result.content[:1200]}")
            lines.append("")
        return "\n".join(lines).strip()

    def _match(self, value) -> GptSearchPredictionMatch | None:
        if not isinstance(value, dict):
            return None
        home_team = self._optional_string(value.get("home_team"))
        away_team = self._optional_string(value.get("away_team"))
        if not home_team or not away_team:
            return None
        return GptSearchPredictionMatch(
            home_team=home_team,
            away_team=away_team,
            competition=self._optional_string(value.get("competition")),
            kickoff_time=self._optional_string(value.get("kickoff_time")),
        )

    def _sources(self, value) -> list[AgentSource]:
        if not isinstance(value, list):
            return []
        sources: list[AgentSource] = []
        for item in value:
            if isinstance(item, dict):
                title = self._optional_string(item.get("title"))
                if title:
                    sources.append(
                        AgentSource(
                            title=title,
                            url=self._optional_string(item.get("url")),
                            checked_at=self._optional_string(item.get("checked_at")),
                            tier=2,
                        )
                    )
            else:
                title = self._optional_string(item)
                if title:
                    sources.append(AgentSource(title=title, tier=2))
        return sources

    def _string_list(self, value) -> list[str]:
        if not isinstance(value, list):
            return []
        return [str(item).strip() for item in value if str(item).strip()]

    def _optional_string(self, value) -> str | None:
        if value is None:
            return None
        text = str(value).strip()
        return text or None
