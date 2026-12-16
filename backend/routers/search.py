"""
ClassDB — Search Router
Endpoints for filtering and discovering study materials.
"""

from fastapi import APIRouter, Depends, Query
from typing import Optional

from backend.routers.deps import current_session
from backend.services.search_service import search_materials, get_filter_options

router = APIRouter()


@router.get("/materials")
async def search(
    university: Optional[str] = Query(None, description="Filter by university name"),
    course: Optional[str] = Query(None, description="Filter by course code or title"),
    professor: Optional[str] = Query(None, description="Filter by professor name"),
    term: Optional[str] = Query(None, description="Filter by term (e.g., Fall, 2025)"),
    doc_type: Optional[str] = Query(None, description="Filter by document type"),
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(20, ge=1, le=100, description="Results per page"),
    _session: dict = Depends(current_session),
):
    """
    Search and filter study materials across the ClassDB repository.
    Supports filtering by university, course, professor, term, and doc type.
    Requires a verified session: the library is peer-only, not public.
    """
    results = search_materials(
        university=university,
        course=course,
        professor=professor,
        term=term,
        doc_type=doc_type,
        page=page,
        page_size=page_size,
    )
    return results


@router.get("/filters")
async def filters(_session: dict = Depends(current_session)):
    """
    Returns available filter options for the frontend dropdowns.
    Includes lists of universities, courses, professors, and terms.
    """
    return get_filter_options()
