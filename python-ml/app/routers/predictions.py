from typing import Any

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from app.dependencies import require_approved_user
from app.services.firebase_service import save_forecast
from app.services.prediction_service import forecast_yield

router = APIRouter(tags=["predictions"])


class YieldPredictionRequest(BaseModel):
    historyKg: list[float] = Field(min_length=2, description="Historical monthly yield in kilograms")
    periods: int = Field(default=1, ge=1, le=24)


@router.post("/predict/yield")
def predict_yield(
    payload: YieldPredictionRequest,
    user: dict[str, Any] = Depends(require_approved_user),
) -> dict:
    predictions = forecast_yield(payload.historyKg, payload.periods)
    forecast_id = save_forecast(
        user["uid"], payload.historyKg, payload.periods, predictions
    )
    return {
        "data": {
            "id": forecast_id,
            "unit": "kg",
            "method": "moving_average_baseline",
            "predictions": predictions,
        }
    }