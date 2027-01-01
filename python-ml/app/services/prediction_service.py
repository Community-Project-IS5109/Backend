from app.ml_models.yield_forecast import moving_average_forecast


def forecast_yield(history_kg: list[float], periods: int) -> list[float]:
    return moving_average_forecast(history_kg, periods)