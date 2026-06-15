from app.config import Settings


def test_settings_reads_environment_values(monkeypatch):
    monkeypatch.setenv("DATABASE_URL", "postgresql+psycopg://user:pass@localhost:5432/db")
    monkeypatch.setenv("REDIS_URL", "redis://localhost:6379/1")
    monkeypatch.setenv("API_FOOTBALL_BASE_URL", "https://example.com")
    monkeypatch.setenv("API_FOOTBALL_KEY", "secret")
    monkeypatch.setenv("OPENAI_API_KEY", "openai-secret")
    monkeypatch.setenv("OPENAI_MODEL", "gpt-5")
    monkeypatch.setenv("ANTHROPIC_API_KEY", "anthropic-secret")

    settings = Settings()

    assert settings.database_url == "postgresql+psycopg://user:pass@localhost:5432/db"
    assert settings.redis_url == "redis://localhost:6379/1"
    assert settings.api_football_base_url == "https://example.com"
    assert settings.api_football_key == "secret"
    assert settings.openai_api_key == "openai-secret"
    assert settings.openai_model == "gpt-5"
    assert settings.anthropic_api_key == "anthropic-secret"


def test_settings_rejects_default_auth_secret_in_production(monkeypatch):
    monkeypatch.setenv("APP_ENV", "production")
    monkeypatch.setenv("AUTH_TOKEN_SECRET", "change-me-in-production")

    try:
        Settings()
    except ValueError as error:
        assert "AUTH_TOKEN_SECRET" in str(error)
    else:
        raise AssertionError("production must reject default auth token secret")


def test_settings_accepts_strong_auth_secret_in_production(monkeypatch):
    monkeypatch.setenv("APP_ENV", "production")
    monkeypatch.setenv("AUTH_TOKEN_SECRET", "prod-secret-with-enough-length")

    settings = Settings()

    assert settings.app_env == "production"
    assert settings.auth_token_secret == "prod-secret-with-enough-length"
