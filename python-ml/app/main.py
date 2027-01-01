from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from app.config import settings
from app.routers import predictions

app = FastAPI(title="Forest Hill Tea Forecast API", version="1.0.0")
allowed_origins = [
    "http://localhost:5173",
    "https://frontend-lyart-theta-85.vercel.app",
    *[
        origin.strip().rstrip("/")
        for origin in settings.cors_origin.split(",")
        if origin.strip().rstrip("/")
    ],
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