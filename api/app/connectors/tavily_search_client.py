from __future__ import annotations

from dataclasses import dataclass

import httpx


@dataclass(frozen=True)
class WebSearchResult:
    title: str
    url: str
    content: str
    published_at: str | None = None


class TavilySearchClient:
    def __init__(self, api_key: str, base_url: str = "https://api.tavily.com") -> None:
        self.api_key = api_key
        self.base_url = base_url.rstrip("/")

    def search(self, query: str, max_results: int = 8) -> list[WebSearchResult]:
        if not self.api_key:
            return []

        response = httpx.post(
            f"{self.base_url}/search",
            json={
                "api_key": self.api_key,
                "query": query,
                "search_depth": "advanced",
                "topic": "news",
                "max_results": max_results,
                "include_answer": False,
                "include_raw_content": False,
            },
            timeout=30,
        )
        try:
            response.raise_for_status()
        except httpx.HTTPStatusError as exc:
            raise RuntimeError(f"Tavily search failed: {exc.response.status_code} {exc.response.text[:240]}") from exc
        payload = response.json()
        return [self._normalize_result(item) for item in payload.get("results", []) if self._has_required_fields(item)]

    def _has_required_fields(self, item: dict) -> bool:
        return bool(str(item.get("title") or "").strip() and str(item.get("url") or "").strip() and str(item.get("content") or "").strip())

    def _normalize_result(self, item: dict) -> WebSearchResult:
        return WebSearchResult(
            title=str(item.get("title") or "").strip(),
            url=str(item.get("url") or "").strip(),
            content=str(item.get("content") or "").strip(),
            published_at=str(item.get("published_date") or "").strip() or None,
        )
