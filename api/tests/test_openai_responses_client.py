import respx
from httpx import ReadTimeout, Response

from app.connectors.openai_responses_client import OpenAIResponsesClient


@respx.mock
def test_openai_client_calls_chat_completions_for_prediction_text():
    route = respx.post("https://api.openai.com/v1/chat/completions").mock(
        return_value=Response(200, json={"choices": [{"message": {"content": "主队优势明显，但必须关注伤停。"}}]})
    )
    client = OpenAIResponsesClient(api_key="openai-secret", model="gpt-4o-mini")

    text = client.generate_prediction("真实比赛上下文")

    assert text == "主队优势明显，但必须关注伤停。"
    assert len(route.calls) == 1
    request = route.calls[0].request
    assert request.headers["authorization"] == "Bearer openai-secret"
    payload = request.content.decode()
    assert '"model":"gpt-4o-mini"' in payload
    assert "真实比赛上下文" in payload


@respx.mock
def test_openai_client_adds_v1_to_proxy_base_url():
    route = respx.post("https://api.wula.mom/v1/chat/completions").mock(
        return_value=Response(200, json={"choices": [{"message": {"content": "ok"}}]})
    )
    client = OpenAIResponsesClient(api_key="proxy-secret", model="gpt-4o-mini", base_url="https://api.wula.mom")

    assert client.generate_prediction("context") == "ok"
    assert len(route.calls) == 1


@respx.mock
def test_openai_client_retries_transient_transport_errors():
    route = respx.post("https://api.wula.mom/v1/chat/completions").mock(
        side_effect=[
            ReadTimeout("read operation timed out"),
            Response(200, json={"choices": [{"message": {"content": "retry ok"}}]}),
        ]
    )
    client = OpenAIResponsesClient(
        api_key="proxy-secret",
        model="gpt-5.4",
        base_url="https://api.wula.mom",
        max_retries=1,
        retry_backoff_seconds=0,
    )

    assert client.generate_prediction("context") == "retry ok"
    assert len(route.calls) == 2
