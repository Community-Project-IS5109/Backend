from collections.abc import Sequence


def moving_average_forecast(history: Sequence[float], periods: int, window: int = 3) -> list[float]:
    """Return a simple baseline forecast; replace with a trained model when data is ready."""
    values = list(history)
    forecasts = []

    for _ in range(periods):
        prediction = sum(values[-window:]) / min(len(values), window)
        forecasts.append(round(prediction, 2))
        values.append(prediction)

    return forecasts