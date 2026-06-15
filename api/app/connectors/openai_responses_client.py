from __future__ import annotations

import time

import httpx


class OpenAIResponsesClient:
    def __init__(
        self,
        api_key: str,
        model: str,
        base_url: str = "https://api.openai.com/v1",
        timeout_seconds: float = 90,
        max_retries: int = 2,
        retry_backoff_seconds: float = 1,
    ) -> None:
        self.api_key = api_key
        self.model = model
        normalized_base_url = base_url.rstrip("/")
        self.base_url = normalized_base_url if normalized_base_url.endswith("/v1") else f"{normalized_base_url}/v1"
        self.timeout_seconds = timeout_seconds
        self.max_retries = max(0, max_retries)
        self.retry_backoff_seconds = max(0, retry_backoff_seconds)

    def generate_prediction(self, context: str) -> str:
        if not self.api_key:
            raise ValueError("OPENAI_API_KEY is required")

        response = self._post_with_retries(context)
        try:
            response.raise_for_status()
        except httpx.HTTPStatusError as exc:
            message = exc.response.text[:500]
            raise RuntimeError(f"OpenAI-compatible request failed: {exc.response.status_code} {message}") from exc
        try:
            payload = response.json()
        except ValueError as exc:
            raise RuntimeError(f"OpenAI-compatible response was not JSON: {response.text[:500]}") from exc
        output_text = payload.get("output_text")
        if output_text:
            return output_text
        choices = payload.get("choices")
        if isinstance(choices, list) and choices:
            content = choices[0].get("message", {}).get("content")
            if content:
                return content
        raise ValueError("OpenAI-compatible response did not include text output")

    def _post_with_retries(self, context: str) -> httpx.Response:
        last_error: httpx.TransportError | None = None
        for attempt in range(self.max_retries + 1):
            try:
                return httpx.post(
                    f"{self.base_url}/chat/completions",
                    headers={
                        "Authorization": f"Bearer {self.api_key}",
                        "Content-Type": "application/json",
                    },
                    json={
                        "model": self.model,
                        "messages": [
                            {
                                "role": "system",
                                "content": (
                                    "You are a football prediction analyst. Use only real externally searched football information. "
                                    "If data is insufficient, say so explicitly and do not invent facts. Return JSON when asked."
                                ),
                            },
                            {"role": "user", "content": context},
                        ],
                        "temperature": 0.2,
                    },
                    timeout=self.timeout_seconds,
                )
            except httpx.TransportError as exc:
                last_error = exc
                if attempt >= self.max_retries:
                    break
                if self.retry_backoff_seconds:
                    time.sleep(self.retry_backoff_seconds * (attempt + 1))
        message = str(last_error)[:500] if last_error is not None else "unknown transport error"
        raise RuntimeError(f"OpenAI-compatible request failed: {message}") from last_error
