"""
ClassDB — Admin Service
Business logic for admin operations: material approval, deletion, user management, stats.
"""

import json
from typing import Optional

from backend.config import get_settings
from backend.database import get_db
from backend.services.auth_service import verify_session_token
from backend.services.file_storage import delete_file


def require_admin(token: str) -> dict:
    """
    Verifies the session token AND checks the user has admin role.
    Returns the user record if authorized.
    Raises ValueError if unauthorized.
    """
    payload = verify_session_token(token)
    user_id = payload.get("user_id")
    if not user_id:
        raise ValueError("Invalid session")

    with get_db() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM users WHERE id = %s", (user_id,))
            user = cur.fetchone()

    if not user:
        raise ValueError("User not found")
    if user.get("role") not in ("admin", "moderator"):
        raise ValueError("Admin access required")

    return dict(user)


# ============================================================
# Material Management
# ============================================================


def list_materials_admin(
    status_filter: Optional[str] = None,
    page: int = 1,
    page_size: int = 50,
) -> dict:
    """Lists all materials with full details for admin review."""
    with get_db() as conn:
        with conn.cursor() as cur:
            conditions = []
            params: list = []

            if status_filter:
                conditions.append("m.status = %s")
                params.append(status_filter)

            where_clause = ("WHERE " + " AND ".join(conditions)) if conditions else ""

            # Count
            cur.execute(
                f"SELECT COUNT(*) AS total FROM materials m {where_clause}", params
            )
            total = cur.fetchone()["total"]

            # Data
            offset = (page - 1) * page_size
            cur.execute(
                f"""
                SELECT
                    m.id, m.title, m.file_url, m.file_hash, m.doc_type,
                    m.file_size, m.status, m.created_at, m.metadata,
                    uploader.id AS uploader_id, uploader.email AS uploader_email,
                    c.course_number, c.title AS course_title,
                    p.first_name AS prof_first_name,
                    p.last_name AS prof_last_name,
                    t.season AS term_season,
                    t.year AS term_year
                FROM materials m
                LEFT JOIN users uploader ON m.uploader_id = uploader.id
                LEFT JOIN course_offerings co ON m.offering_id = co.id
                LEFT JOIN courses c ON co.course_id = c.id
                LEFT JOIN professors p ON co.professor_id = p.id
                LEFT JOIN academic_terms t ON co.term_id = t.id
                {where_clause}
                ORDER BY m.created_at DESC
                LIMIT %s OFFSET %s
                """,
                params + [page_size, offset],
            )
            rows = cur.fetchall()

            # Format to match the nested structure the frontend expects
            data = []
            for row in rows:
                item = {
                    "id": str(row["id"]),
                    "title": row["title"],
                    "file_url": row["file_url"],
                    "file_hash": row["file_hash"],
                    "doc_type": row["doc_type"],
                    "file_size": row["file_size"],
                    "status": row["status"],
                    "created_at": row["created_at"].isoformat() if row["created_at"] else None,
                    "metadata": row["metadata"],
                    "uploader": {
                        "id": str(row["uploader_id"]),
                        "email": row["uploader_email"],
                    },
                    "offering": None,
                }
                if row["course_number"]:
                    item["offering"] = {
                        "course": {
                            "course_number": row["course_number"],
                            "title": row["course_title"],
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


def approve_material(
    material_id: str,
    offering_id: Optional[str] = None,
    custom_course: Optional[str] = None,
    custom_professor: Optional[str] = None,
    custom_term: Optional[str] = None,
) -> dict:
    """Approves a material and optionally assigns it to a course offering."""
    with get_db() as conn:
        with conn.cursor() as cur:
            if offering_id:
                cur.execute(
                    """
                    UPDATE materials SET status = 'approved', offering_id = %s, updated_at = NOW()
                    WHERE id = %s
                    RETURNING *
                    """,
                    (offering_id, material_id),
                )
            elif custom_course:
                # Fetch existing metadata to avoid overwriting other keys
                cur.execute(
                    "SELECT metadata FROM materials WHERE id = %s", (material_id,)
                )
                row = cur.fetchone()
                if not row:
                    raise ValueError("Material not found")

                meta = row["metadata"] or {}
                meta["custom_course"] = custom_course
                if custom_professor:
                    meta["custom_professor"] = custom_professor
                if custom_term:
                    meta["custom_term"] = custom_term

                cur.execute(
                    """
                    UPDATE materials
                    SET status = 'approved', offering_id = NULL,
                        metadata = %s, updated_at = NOW()
                    WHERE id = %s
                    RETURNING *
                    """,
                    (json.dumps(meta), material_id),
                )
            else:
                cur.execute(
                    """
                    UPDATE materials SET status = 'approved', updated_at = NOW()
                    WHERE id = %s
                    RETURNING *
                    """,
                    (material_id,),
                )

            result = cur.fetchone()
            conn.commit()
            if not result:
                raise ValueError("Material not found")
            return dict(result)


def reject_material(material_id: str) -> dict:
    """Rejects a material (keeps record but marks as rejected)."""
    with get_db() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                UPDATE materials SET status = 'rejected', updated_at = NOW()
                WHERE id = %s
                RETURNING *
                """,
                (material_id,),
            )
            result = cur.fetchone()
            conn.commit()
            if not result:
                raise ValueError("Material not found")
            return dict(result)


def delete_material(material_id: str) -> None:
    """
    Permanently deletes a material: removes the storage file and DB record.
    """
    with get_db() as conn:
        with conn.cursor() as cur:
            # Get the material to find the file URL
            cur.execute(
                "SELECT id, file_url FROM materials WHERE id = %s", (material_id,)
            )
            row = cur.fetchone()
            if not row:
                raise ValueError("Material not found")

            # Delete file from disk
            delete_file(row["file_url"])

            # Delete database record
            cur.execute("DELETE FROM materials WHERE id = %s", (material_id,))
            conn.commit()


# ============================================================
# User Management
# ============================================================


def list_users(page: int = 1, page_size: int = 50) -> dict:
    """Lists all registered users."""
    with get_db() as conn:
        with conn.cursor() as cur:
            # Count
            cur.execute("SELECT COUNT(*) AS total FROM users")
            total = cur.fetchone()["total"]

            # Data
            offset = (page - 1) * page_size
            cur.execute(
                """
                SELECT id, email, is_verified, role, created_at
                FROM users
                ORDER BY created_at DESC
                LIMIT %s OFFSET %s
                """,
                (page_size, offset),
            )
            rows = cur.fetchall()
            data = []
            for row in rows:
                item = dict(row)
                item["id"] = str(item["id"])
                if item.get("created_at"):
                    item["created_at"] = item["created_at"].isoformat()
                data.append(item)

            return {
                "data": data,
                "total": total,
                "page": page,
                "page_size": page_size,
            }


def update_user_role(user_id: str, new_role: str) -> dict:
    """Updates a user's role (student/admin/moderator)."""
    if new_role not in ("student", "admin", "moderator"):
        raise ValueError(f"Invalid role: {new_role}")

    with get_db() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                UPDATE users SET role = %s, updated_at = NOW()
                WHERE id = %s
                RETURNING *
                """,
                (new_role, user_id),
            )
            result = cur.fetchone()
            conn.commit()
            if not result:
                raise ValueError("User not found")
            return dict(result)


# ============================================================
# Stats
# ============================================================


def get_admin_stats() -> dict:
    """Returns platform-wide statistics for the admin dashboard."""
    with get_db() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT
                    (SELECT COUNT(*) FROM users) AS total_users,
                    (SELECT COUNT(*) FROM materials) AS total_materials,
                    (SELECT COUNT(*) FROM materials WHERE status = 'pending') AS pending_materials,
                    (SELECT COUNT(*) FROM materials WHERE status = 'approved') AS approved_materials
                """
            )
            row = cur.fetchone()
            return dict(row)
