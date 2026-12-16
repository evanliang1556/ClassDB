"""
ClassDB — Authentication Router
Endpoints for .edu magic link login and token verification.
"""

import logging

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from backend.config import get_settings
from backend.routers.deps import current_session
from backend.services.auth_service import (
    validate_edu_email,
    create_magic_link_token,
    send_magic_link_email,
    verify_magic_link_token,
    create_session_token,
    get_or_create_user,
    mark_user_verified,
    check_login_rate_limit,
)

router = APIRouter()
logger = logging.getLogger(__name__)


class LoginRequest(BaseModel):
    """Request body for the login endpoint."""
    email: str


class LoginResponse(BaseModel):
    """Response body for the login endpoint."""
    message: str
    email: str


class VerifyResponse(BaseModel):
    """Response body for the verify endpoint."""
    message: str
    token: str
    user: dict


@router.get("/health")
async def auth_health():
    """Simple auth router health check."""
    return {"status": "ok", "service": "auth"}


@router.post("/login", response_model=LoginResponse)
async def login(request: LoginRequest):
    """
    Send a magic link to the user's .edu email.
    1. Validates the email (syntax + MX records + .edu domain)
    2. Throttles repeat requests for the same address
    3. Creates or finds the user in the database
    4. Generates a JWT magic link token
    5. Sends the verification email via SMTP
    """
    # Step 1: Validate the email
    try:
        normalized_email = validate_edu_email(request.email)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    # Step 2: Throttle so this endpoint can't be used to spam inboxes
    # (or burn the SMTP quota) with unlimited magic links.
    try:
        check_login_rate_limit(normalized_email)
    except ValueError as e:
        raise HTTPException(status_code=429, detail=str(e))

    # Step 3: Get or create user record
    try:
        get_or_create_user(normalized_email)
    except Exception:
        logger.exception("Failed to get or create user during login")
        raise HTTPException(status_code=500, detail="Something went wrong. Please try again.")

    # Step 4: Generate magic link token
    token = create_magic_link_token(normalized_email)
    settings = get_settings()
    magic_link = f"{settings.frontend_url}/verify?token={token}"

    # Step 5: Send the email
    try:
        send_magic_link_email(normalized_email, magic_link)
    except Exception:
        logger.exception("Failed to send magic link email")
        raise HTTPException(
            status_code=500, detail="Could not send the verification email. Please try again."
        )

    return LoginResponse(
        message="Magic link sent! Check your inbox.",
        email=normalized_email,
    )


@router.get("/verify")
async def verify(token: str):
    """
    Verify a magic link token and authenticate the user.
    1. Decodes and validates the JWT
    2. Marks the user as verified in the database
    3. Returns a session JWT for frontend use
    """
    # Step 1: Verify the token
    try:
        payload = verify_magic_link_token(token)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    email = payload.get("sub")
    if not email:
        raise HTTPException(status_code=400, detail="Invalid token: missing email")

    # Step 2: Mark user verified
    try:
        user = mark_user_verified(email)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception:
        logger.exception("Failed to mark user verified")
        raise HTTPException(status_code=500, detail="Something went wrong. Please try again.")

    # Step 3: Create session token
    session_token = create_session_token(email, user["id"])

    return {
        "message": "Email verified successfully!",
        "token": session_token,
        "user": {
            "id": user["id"],
            "email": user["email"],
            "is_verified": user["is_verified"],
            "role": user.get("role", "student"),
        },
    }


@router.get("/me")
async def get_current_user(session: dict = Depends(current_session)):
    """
    Returns the current user's info from a valid session token.
    The token travels in the Authorization header, not the query string, so it
    does not end up in access logs or browser history.
    """
    email = session.get("sub")

    try:
        user = get_or_create_user(email)
    except Exception:
        logger.exception("Failed to load user for session")
        raise HTTPException(status_code=500, detail="Something went wrong. Please try again.")

    return {
        "email": email,
        "user_id": str(user["id"]),
        "is_verified": user.get("is_verified", False),
        "role": user.get("role", "student"),
    }
