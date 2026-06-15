from dataclasses import dataclass
import json
from typing import Protocol

from app.agent.response_models import AgentSource


class ExternalSearchClient(Protocol):
    def generate_prediction(self, context: str) -> str: ...


@dataclass(frozen=True)
class ExternalSearchResult:
    summary: str
    facts: list[str]
    analysis: str
    recommendation: str | None
    confidence: str | None
    risk: str | None
    sources: list[AgentSource]
    unavailable_reason: str | None = None

    @property
    def available(self) -> bool:
        return self.unavailable_reason is None


class AgentExternalSearch:
    def __init__(self, gpt_client: ExternalSearchClient | None, gpt_configured: bool) -> None:
        self.gpt_client = gpt_client
        self.gpt_configured = gpt_configured

    def search(self, query: str) -> ExternalSearchResult:
        if not self.gpt_configured or self.gpt_client is None:
            return ExternalSearchResult(
                summary="Real-time external search is unavailable because GPT search is not configured.",
                facts=[],
                analysis="",
                recommendation=None,
                confidence=None,
                risk=None,
                sources=[],
                unavailable_reason="gpt_search_unavailable",
            )

        context = (
            "Search live external football information for this user request and return strict JSON only. "
            "Do not invent matches, injuries, odds, statistics, or sources. If information is uncertain, say it in risk. "
            "JSON schema: {facts: string[], analysis: string, recommendation: string, confidence: string, risk: string, sources: string[]}. "
            "Facts are externally checkable information. Analysis explains the football edge. Recommendation is only for paid users. "
            f"User request: {query}"
        )
        try:
            raw = self.gpt_client.generate_prediction(context)
        except Exception as exc:
            return ExternalSearchResult(
                summary="Real-time external search failed, so no prediction was generated.",
                facts=[],
                analysis="",
                recommendation=None,
                confidence=None,
                risk=None,
                sources=[],
                unavailable_reason=f"gpt_search_failed: {str(exc)[:240] or exc.__class__.__name__}",
            )
        return self._parse_result(raw)

    def generate_report_from_context(self, prompt_context: str, user_request: str) -> ExternalSearchResult:
        return self.search(
            "Generate a professional football prediction report using only this verified match context. "
            "Do not add facts that are not in the verified context. "
            f"User request: {user_request}\n\nVerified context:\n{prompt_context}"
        )

    def _parse_result(self, raw: str) -> ExternalSearchResult:
        try:
            payload = json.loads(raw)
        except json.JSONDecodeError:
            return ExternalSearchResult(
                summary=raw,
                facts=[],
                analysis=raw,
                recommendation=None,
                confidence=None,
                risk="The model returned unstructured text, so source separation is limited.",
                sources=[AgentSource(title="GPT external search", tier=2)],
            )

        facts = self._string_list(payload.get("facts"))
        analysis = str(payload.get("analysis") or "No analysis returned.")
        recommendation = self._optional_string(payload.get("recommendation"))
        confidence = self._optional_string(payload.get("confidence"))
        risk = self._optional_string(payload.get("risk"))
        source_titles = self._string_list(payload.get("sources")) or ["GPT external search"]
        summary = analysis
        return ExternalSearchResult(
            summary=summary,
            facts=facts,
            analysis=analysis,
            recommendation=recommendation,
            confidence=confidence,
            risk=risk,
            sources=[AgentSource(title=source, tier=2) for source in source_titles],
        )

    def _string_list(self, value) -> list[str]:
        if not isinstance(value, list):
            return []
        return [str(item).strip() for item in value if str(item).strip()]

    def _optional_string(self, value) -> str | None:
        if value is None:
            return None
        text = str(value).strip()
        return text or None
