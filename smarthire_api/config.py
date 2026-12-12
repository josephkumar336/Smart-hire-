from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "SmartHire AI"
    database_url: str = "sqlite:///./smarthire.db"
    jwt_secret: str = Field(
        default="development-only-change-this-secret-key-to-at-least-32-characters",
        repr=False,
    )
    jwt_algorithm: str = "HS256"
    access_token_minutes: int = 60
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()

