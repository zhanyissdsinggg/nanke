import pytest

from app import rate_limit


@pytest.fixture(autouse=True)
def use_memory_rate_limiter(monkeypatch):
    monkeypatch.setattr("app.rate_limit.settings.redis_url", "memory://test")
    rate_limit._test_counter.values.clear()
    rate_limit._test_counter.expirations.clear()
