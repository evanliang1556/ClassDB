"""
ClassDB — Search Service
Handles filtered queries across the normalized database schema.
Uses proper SQL JOINs instead of post-filtering for efficiency.
"""

from typing import Optional

from backend.database import get_db


def search_materials(
    university: Optional[str] = None,
    course: Optional[str] = None,
    professor: Optional[str] = None,
    term: Optional[str] = None,
    doc_type: Optional[str] = None,
    page: int = 1,
    page_size: int = 20,
) -> dict:
    """
    Searches materials with optional filters using SQL JOINs.
    Returns a dict with 'data' (list of results) and 'total' (count).
    """
    with get_db() as conn:
        with conn.cursor() as cur:
            # Build WHERE conditions dynamically
            conditions = ["m.status = 'approved'"]
            params: list = []

            if doc_type:
                conditions.append("m.doc_type = %s")
                params.append(doc_type)

            if course:
                conditions.append(
                    "(c.course_number ILIKE %s OR c.title ILIKE %s"
                    " OR m.metadata->>'custom_course' ILIKE %s)"
                )
                pat = f"%{course}%"
                params.extend([pat, pat, pat])

            if professor:
                conditions.append(
                    "(p.first_name ILIKE %s OR p.last_name ILIKE %s"
                    " OR m.metadata->>'custom_professor' ILIKE %s)"
                )
                pat = f"%{professor}%"
                params.extend([pat, pat, pat])

            if term:
                conditions.append(
                    "(CONCAT(t.season, ' ', t.year) ILIKE %s"
                    " OR m.metadata->>'custom_term' ILIKE %s)"
                )
                pat = f"%{term}%"
                params.extend([pat, pat])

            if university:
                conditions.append("u.name ILIKE %s")
                params.append(f"%{university}%")

            where_clause = " AND ".join(conditions)

            # Count query
            count_sql = f"""
                SELECT COUNT(*) AS total
                FROM materials m
                LEFT JOIN course_offerings co ON m.offering_id = co.id
                LEFT JOIN courses c ON co.course_id = c.id
                LEFT JOIN professors p ON co.professor_id = p.id
                LEFT JOIN academic_terms t ON co.term_id = t.id
                LEFT JOIN departments d ON c.department_id = d.id
                LEFT JOIN universities u ON d.university_id = u.id
                WHERE {where_clause}
            """
            cur.execute(count_sql, params)
            total = cur.fetchone()["total"]

            # Data query with pagination
            offset = (page - 1) * page_size
            data_sql = f"""
                SELECT
                    m.id, m.title, m.doc_type, m.file_size,
                    m.metadata, m.created_at,
                    uploader.email AS uploader_email,
                    c.course_number, c.title AS course_title,
                    p.first_name AS prof_first_name,
                    p.last_name AS prof_last_name,
                    t.season AS term_season,
                    t.year AS term_year,
                    u.name AS university_name,
                    d.code AS department_code
                FROM materials m
                LEFT JOIN users uploader ON m.uploader_id = uploader.id
                LEFT JOIN course_offerings co ON m.offering_id = co.id
                LEFT JOIN courses c ON co.course_id = c.id
                LEFT JOIN professors p ON co.professor_id = p.id
                LEFT JOIN academic_terms t ON co.term_id = t.id
                LEFT JOIN departments d ON c.department_id = d.id
                LEFT JOIN universities u ON d.university_id = u.id
                WHERE {where_clause}
                ORDER BY m.created_at DESC
                LIMIT %s OFFSET %s
            """
            cur.execute(data_sql, params + [page_size, offset])
            rows = cur.fetchall()

            # Format results to match the nested structure the frontend expects
            data = []
            for row in rows:
                item = {
                    "id": str(row["id"]),
                    "title": row["title"],
                    # No file_url: clients download via /materials/{id}/download,
                    # which authenticates the request before serving bytes.
                    "doc_type": row["doc_type"],
                    "file_size": row["file_size"],
                    "metadata": row["metadata"],
                    "created_at": row["created_at"].isoformat() if row["created_at"] else None,
                    "uploader": {"email": row["uploader_email"]},
                    "offering": None,
                }
                # Build nested offering object if course data exists
                if row["course_number"]:
                    item["offering"] = {
                        "course": {
                            "course_number": row["course_number"],
                            "title": row["course_title"],
                            "department": {
                                "code": row["department_code"],
                                "university": {
                                    "name": row["university_name"],
                                },
                            } if row["department_code"] else None,
                        },
                        "professor": {
                            "first_name": row["prof_first_name"],
                            "last_name": row["prof_last_name"],
                        } if row["prof_first_name"] else None,
                        "term": {
                            "season": row["term_season"],
                            "year": row["term_year"],
                        } if row["term_season"] else None,
                    }
                data.append(item)

            return {
                "data": data,
                "total": total,
                "page": page,
                "page_size": page_size,
            }


def get_filter_options() -> dict:
    """
    Returns available filter options for the frontend dropdowns.
    """
    with get_db() as conn:
        with conn.cursor() as cur:
            cur.execute(
                "SELECT id, name, domain FROM universities WHERE is_active = true"
            )
            universities = [dict(r) for r in cur.fetchall()]

            cur.execute(
                """
                SELECT c.id, c.course_number, c.title, d.code AS department_code
                FROM courses c
                LEFT JOIN departments d ON c.department_id = d.id
                """
            )
            courses = [dict(r) for r in cur.fetchall()]

            cur.execute("SELECT id, first_name, last_name FROM professors")
            professors = [dict(r) for r in cur.fetchall()]

            cur.execute(
                "SELECT id, season, year FROM academic_terms ORDER BY year DESC, season"
            )
            terms = [dict(r) for r in cur.fetchall()]

            # Convert UUID objects to strings for JSON serialization
            for lst in [universities, courses, professors, terms]:
                for item in lst:
                    if "id" in item:
                        item["id"] = str(item["id"])

            return {
                "universities": universities,
                "courses": courses,
                "professors": professors,
                "terms": terms,
            }
