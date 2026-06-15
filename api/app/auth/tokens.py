from __future__ import annotations

import base64
import hashlib
import hmac
import json
import time
from typing import Any


def _encode(payload: bytes) -> str:
    return base64.urlsafe_b64encode(payload).decode("ascii").rstrip("=")


def _decode(payload: str) -> bytes:
    padding = "=" * (-len(payload) % 4)
    return base64.urlsafe_b64decode(f"{payload}{padding}")


def create_access_token(user_id: int, secret: str, ttl_seconds: int = 60 * 60 * 12) -> str:
    payload = {
        "sub": str(user_id),
        "exp": int(time.time()) + ttl_seconds,
    }
    body = _encode(json.dumps(payload, separators=(",", ":")).encode("utf-8"))
    signature = hmac.new(secret.encode("utf-8"), body.encode("ascii"), hashlib.sha256).digest()
    return f"{body}.{_encode(signature)}"


def verify_access_token(token: str, secret: str) -> int | None:
    try:
        body, signature = token.split(".", 1)
    except ValueError:
        return None

    expected = hmac.new(secret.encode("utf-8"), body.encode("ascii"), hashlib.sha256).digest()
    try:
        supplied = _decode(signature)
    except ValueError:
        return None
    if not hmac.compare_digest(expected, supplied):
        return None

    try:
        payload: dict[str, Any] = json.loads(_decode(body))
    except (json.JSONDecodeError, ValueError):
        return None

    if int(payload.get("exp", 0)) < int(time.time()):
        return None
    try:
        return int(payload["sub"])
    except (KeyError, TypeError, ValueError):
        return None
