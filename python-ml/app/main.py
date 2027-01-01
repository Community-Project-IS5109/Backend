from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic_settings import BaseSettings, SettingsConfigDict
import uvicorn

from app.routers import predictions

class Settings(BaseSettings):
    host: str = "127.0.0.1"
    port: int = 8000
    cors_origin: str = "http://localhost:5173"

    model_config = SettingsConfigDict(
        env_file=".env", env_file_encoding="utf-8", extra="ignore"
    )


settings = Settings()
app = FastAPI(title="Forest Hill Tea Forecast API", version="1.0.0")
allowed_origins = [
    origin.strip()
    for origin in settings.cors_origin.split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Authorization", "Content-Type"],
)
app.include_router(predictions.router, prefix="/api/v1")


@app.get("/health", tags=["health"])
def health_check() -> dict[str, str]:
    return {"status": "ok", "service": "forest-hill-tea-forecast-api"}


if __name__ == "__main__":
    uvicorn.run(app, host=settings.host, port=settings.port)