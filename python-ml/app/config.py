from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    host: str = "127.0.0.1"
    port: int = 8000
    cors_origin: str = (
        "http://localhost:5173,https://frontend-lyart-theta-85.vercel.app"
    )
    firebase_project_id: str | None = None
    firebase_service_account_path: str | None = None
    forecast_collection: str = "yield_forecasts"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        env_ignore_empty=True,
        extra="ignore",
    )


settings = Settings()