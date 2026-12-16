"""
ClassDB — Router Dependencies
Request-layer auth guards. Business logic stays in services/.
"""

from typing import Optional

from fastapi import Header, HTTPException

from backend.services.auth_service import require_session


def current_session(
    authorization: Optional[str] = Header(None, alias="Authorization"),
) -> dict:
    """
    FastAPI dependency: requires a valid session token on the request.
    Returns the decoded session payload.

    The header is declared optional so a missing one yields 401 (not FastAPI's
    default 422), which is what clients expect for unauthenticated requests.
    """
    if not authorization:
        raise HTTPException(status_code=401, detail="Authentication required")
    try:
        return require_session(authorization)
    except ValueError as e:
        raise HTTPException(status_code=401, detail=str(e))
