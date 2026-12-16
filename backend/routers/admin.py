"""
ClassDB — Admin Router
Protected endpoints for admin operations: material approval, user management, stats.
"""

from fastapi import APIRouter, HTTPException, Header, Query
from pydantic import BaseModel
from typing import Optional

from backend.services.admin_service import (
    require_admin,
    list_materials_admin,
    approve_material,
    reject_material,
    delete_material,
    list_users,
    update_user_role,
    get_admin_stats,
)

router = APIRouter()


def _extract_token(authorization: str) -> str:
    """Extracts the Bearer token from the Authorization header."""
    return authorization.replace("Bearer ", "")


class ApproveRequest(BaseModel):
    offering_id: Optional[str] = None
    custom_course: Optional[str] = None
    custom_professor: Optional[str] = None
    custom_term: Optional[str] = None


class RoleUpdateRequest(BaseModel):
    role: str


# ============================================================
# Stats
# ============================================================


@router.get("/stats")
async def stats(authorization: str = Header(..., alias="Authorization")):
    """Get platform-wide admin statistics."""
    try:
        require_admin(_extract_token(authorization))
    except ValueError as e:
        raise HTTPException(status_code=403, detail=str(e))

    return get_admin_stats()


# ============================================================
# Materials
# ============================================================


@router.get("/materials")
async def materials(
    status: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    authorization: str = Header(..., alias="Authorization"),
):
    """List all materials (filterable by status)."""
    try:
        require_admin(_extract_token(authorization))
    except ValueError as e:
        raise HTTPException(status_code=403, detail=str(e))

    return list_materials_admin(status_filter=status, page=page, page_size=page_size)


@router.patch("/materials/{material_id}/approve")
async def approve(
    material_id: str,
    body: ApproveRequest,
    authorization: str = Header(..., alias="Authorization"),
):
    """Approve a material and optionally assign to a course offering."""
    try:
        require_admin(_extract_token(authorization))
    except ValueError as e:
        raise HTTPException(status_code=403, detail=str(e))

    try:
        material = approve_material(
            material_id, 
            body.offering_id, 
            body.custom_course,
            body.custom_professor,
            body.custom_term
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

    return {"message": "Material approved", "material": material}


@router.patch("/materials/{material_id}/reject")
async def reject(
    material_id: str,
    authorization: str = Header(..., alias="Authorization"),
):
    """Reject a material."""
    try:
        require_admin(_extract_token(authorization))
    except ValueError as e:
        raise HTTPException(status_code=403, detail=str(e))

    try:
        material = reject_material(material_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

    return {"message": "Material rejected", "material": material}


@router.delete("/materials/{material_id}")
async def remove(
    material_id: str,
    authorization: str = Header(..., alias="Authorization"),
):
    """Permanently delete a material (DB record + storage file)."""
    try:
        require_admin(_extract_token(authorization))
    except ValueError as e:
        raise HTTPException(status_code=403, detail=str(e))

    try:
        delete_material(material_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

    return {"message": "Material deleted"}


# ============================================================
# Users
# ============================================================


@router.get("/users")
async def users(
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    authorization: str = Header(..., alias="Authorization"),
):
    """List all registered users."""
    try:
        require_admin(_extract_token(authorization))
    except ValueError as e:
        raise HTTPException(status_code=403, detail=str(e))

    return list_users(page=page, page_size=page_size)


@router.patch("/users/{user_id}/role")
async def change_role(
    user_id: str,
    body: RoleUpdateRequest,
    authorization: str = Header(..., alias="Authorization"),
):
    """Change a user's role."""
    try:
        require_admin(_extract_token(authorization))
    except ValueError as e:
        raise HTTPException(status_code=403, detail=str(e))

    try:
        user = update_user_role(user_id, body.role)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    return {"message": f"User role updated to {body.role}", "user": user}
