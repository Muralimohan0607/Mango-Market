from functools import lru_cache
from typing import List

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded strictly from environment variables / .env."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    environment: str = "development"
    app_name: str = "Mango Market API"
    api_v1_prefix: str = "/api/v1"

    database_url: str
    cors_origins: str = "http://localhost:3000"

    jwt_secret_key: str
    jwt_refresh_secret_key: str
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    refresh_token_expire_days: int = 14

    payment_provider: str = "not_configured"
    payment_webhook_secret: str = ""
    redis_url: str = ""

    # Optional external integration credentials (leave blank unless contracted)
    llm_provider: str = "not_configured"
    llm_api_key: str = ""
    vision_provider: str = "not_configured"
    vision_api_key: str = ""
    gps_provider: str = "not_configured"
    gps_api_key: str = ""
    maps_api_key: str = ""

    @field_validator("jwt_secret_key", "jwt_refresh_secret_key")
    @classmethod
    def validate_secret_length(cls, v: str) -> str:
        if len(v.strip()) < 24:
            raise ValueError("JWT secrets must be at least 24 characters long.")
        return v

    @property
    def cors_origin_list(self) -> List[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
