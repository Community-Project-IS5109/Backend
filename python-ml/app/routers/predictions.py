from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.services.prediction_service import forecast_yield

router = APIRouter(tags=["predictions"])


class YieldPredictionRequest(BaseModel):
    historyKg: list[float] = Field(min_length=2, description="Historical monthly yield in kilograms")
    periods: int = Field(default=1, ge=1, le=24)


@router.post("/predict/yield")
def predict_yield(payload: YieldPredictionRequest) -> dict:
    predictions = forecast_yield(payload.historyKg, payload.periods)
    return {
        "data": {
            "unit": "kg",
            "method": "moving_average_baseline",
            "predictions": predictions,
        }
    }