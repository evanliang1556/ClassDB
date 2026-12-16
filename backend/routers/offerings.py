"""
ClassDB — Offerings Router
Endpoint for listing course offerings (course + professor + term).
Used by the upload modal for material categorization.
"""

from fastapi import APIRouter, Depends

from backend.database import get_db
from backend.routers.deps import current_session

router = APIRouter()


@router.get("/")
async def list_offerings(_session: dict = Depends(current_session)):
    """
    Returns all course offerings with their related course, professor, and term.
    Used to populate the dropdown in the upload modal.
    """
    with get_db() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT
                    co.id,
                    c.course_number, c.title AS course_title,
                    p.first_name AS prof_first_name,
                    p.last_name AS prof_last_name,
                    t.season AS term_season,
                    t.year AS term_year
                FROM course_offerings co
                LEFT JOIN courses c ON co.course_id = c.id
                LEFT JOIN professors p ON co.professor_id = p.id
                LEFT JOIN academic_terms t ON co.term_id = t.id
                ORDER BY t.year DESC, t.season, c.course_number
                """
            )
            rows = cur.fetchall()

    # Format for frontend display
    offerings = []
    for row in rows:
        label = (
            f"{row['course_number'] or '?'} — "
            f"{row['prof_first_name'] or ''} {row['prof_last_name'] or ''} — "
            f"{row['term_season'] or ''} {row['term_year'] or ''}"
        )
        offerings.append({
            "id": str(row["id"]),
            "label": label,
            "course": {
                "course_number": row["course_number"],
                "title": row["course_title"],
            },
            "professor": {
                "first_name": row["prof_first_name"],
                "last_name": row["prof_last_name"],
            },
            "term": {
                "season": row["term_season"],
                "year": row["term_year"],
            },
        })

    return {"offerings": offerings}
