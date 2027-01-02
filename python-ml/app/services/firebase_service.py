import json
from typing import Any

import firebase_admin
from firebase_admin import auth, credentials, firestore
from firebase_admin.exceptions import FirebaseError
from google.cloud.firestore import Client

from app.config import settings


def get_firebase_app() -> firebase_admin.App:
    try:
        return firebase_admin.get_app()
    except ValueError:
        if not settings.firebase_project_id:
            raise RuntimeError("Set FIREBASE_PROJECT_ID in python-ml/.env.")

        service_account_json = settings.firebase_service_account
        if service_account_json:
            try:
                service_account = json.loads(service_account_json)
            except json.JSONDecodeError as error:
                raise RuntimeError(
                    "FIREBASE_SERVICE_ACCOUNT must contain valid service-account JSON."
                ) from error
            if isinstance(service_account.get("private_key"), str):
                service_account["private_key"] = service_account[
                    "private_key"
                ].replace("\\n", "\n")
            credential = credentials.Certificate(service_account)
        else:
            credential = credentials.ApplicationDefault()

        return firebase_admin.initialize_app(
            credential,
            options={"projectId": settings.firebase_project_id},
        )


def get_firestore_client() -> Client:
    return firestore.client(app=get_firebase_app())


def verify_firebase_id_token(id_token: str) -> dict[str, Any]:
    try:
        return auth.verify_id_token(
            id_token,
            app=get_firebase_app(),
            check_revoked=True,
        )
    except (FirebaseError, ValueError) as error:
        raise ValueError("The Firebase ID token is invalid or expired.") from error


def save_forecast(
    user_id: str,
    history_kg: list[float],
    periods: int,
    predictions: list[float],
) -> str:
    document = (
        get_firestore_client()
        .collection(settings.forecast_collection)
        .document()
    )
    document.set(
        {
            "userId": user_id,
            "historyKg": history_kg,
            "periods": periods,
            "unit": "kg",
            "method": "moving_average_baseline",
            "predictions": predictions,
            "createdAt": firestore.SERVER_TIMESTAMP,
        }
    )
    return document.id