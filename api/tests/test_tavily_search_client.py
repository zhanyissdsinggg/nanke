import respx
from httpx import Response

from app.connectors.tavily_search_client import TavilySearchClient


@respx.mock
def test_tavily_search_client_normalizes_search_results():
    route = respx.post("https://example.com/search").mock(
        return_value=Response(
            200,
            json={
                "results": [
                    {
                        "title": "Argentina vs France preview",
                        "url": "https://source.example/preview",
                        "content": "Argentina and France team news for the match.",
                        "published_date": "2026-06-04",
                    },
                    {"title": "Missing url", "content": "Ignored"},
                ]
            },
        )
    )
    client = TavilySearchClient(api_key="secret", base_url="https://example.com")

    results = client.search("Argentina France", max_results=3)

    assert len(route.calls) == 1
    request_payload = route.calls[0].request.content.decode()
    assert "secret" in request_payload
    assert "Argentina France" in request_payload
    assert len(results) == 1
    assert results[0].title == "Argentina vs France preview"
    assert results[0].url == "https://source.example/preview"
    assert results[0].published_at == "2026-06-04"


def test_tavily_search_client_returns_empty_without_key(monkeypatch):
    calls = []

    def fake_post(*args, **kwargs):
        calls.append((args, kwargs))
        raise AssertionError("httpx.post should not be called without an API key")

    monkeypatch.setattr("app.connectors.tavily_search_client.httpx.post", fake_post)

    assert TavilySearchClient(api_key="").search("Argentina France") == []
    assert calls == []
