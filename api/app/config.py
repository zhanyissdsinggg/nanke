from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


DEFAULT_AUTH_TOKEN_SECRETS = {"change-me-in-production", "local-dev-auth-secret"}


class Settings(BaseSettings):
    app_env: str = "development"
    database_url: str = "postgresql+psycopg://worldcup:worldcup@localhost:5432/worldcup"
    redis_url: str = "redis://localhost:6379/0"
    api_football_base_url: str = "https://v3.football.api-sports.io"
    api_football_key: str = ""
    world_cup_season: int = 2026
    openai_api_key: str = ""
    openai_model: str = "gpt-5"
    openai_base_url: str = "https://api.openai.com/v1"
    tavily_api_key: str = ""
    tavily_base_url: str = "https://api.tavily.com"
    anthropic_api_key: str = ""
    auth_token_secret: str = "local-dev-auth-secret"
    cors_allow_origins: str = "http://localhost:3000,http://127.0.0.1:3000,http://localhost:3002,http://127.0.0.1:3002"
    public_site_url: str = "http://localhost:3000"
    payment_provider: str = "fastpay"
    fastpay_base_url: str = "https://www.femaelektronik.com/fastpay"
    fastpay_merchant_id: str = ""
    fastpay_private_key: str = ""
    fastpay_public_key: str = ""
    fastpay_pay_type: str = "bank"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_allow_origins.split(",") if origin.strip()]

    @model_validator(mode="after")
    def validate_production_secrets(self) -> "Settings":
        if self.app_env.lower() == "production":
            if self.auth_token_secret in DEFAULT_AUTH_TOKEN_SECRETS or len(self.auth_token_secret) < 24:
                raise ValueError("AUTH_TOKEN_SECRET must be changed before running in production")
        return self


settings = Settings()
