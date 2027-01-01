from typing import Any

from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.services.firebase_service import get_firestore_client, verify_firebase_id_token

bearer_scheme = HTTPBearer(auto_error=False)


def require_approved_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> dict[str, Any]:
    if credentials is None:
        raise HTTPException(
            status_code=401,
            detail="A Firebase bearer token is required.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        decoded_token = verify_firebase_id_token(credentials.credentials)
    except ValueError as error:
        raise HTTPException(
            status_code=401,
            detail=str(error),
            headers={"WWW-Authenticate": "Bearer"},
        ) from error

    user_id = decoded_token.get("uid")
    if not user_id:
        raise HTTPException(status_code=401, detail="The Firebase ID token has no user ID.")

    profile = get_firestore_client().collection("users").document(user_id).get()
    if not profile.exists or profile.to_dict().get("status") != "approved":
        raise HTTPException(
            status_code=403,
            detail="This account is not approved for access.",
        )

    return decoded_token