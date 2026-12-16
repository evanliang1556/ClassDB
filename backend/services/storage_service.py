"""
ClassDB — Storage Service
Handles file hashing (SHA-256), duplicate detection, disk-based uploads,
and material record creation in the database.
"""

import hashlib
from typing import Optional

from backend.database import get_db
from backend.services.file_storage import upload_file


def compute_file_hash(file_bytes: bytes) -> str:
    """Computes SHA-256 hash of file contents for dedup and DMCA enforcement."""
    return hashlib.sha256(file_bytes).hexdigest()


def check_duplicate_hash(file_hash: str) -> Optional[dict]:
    """
    Checks if a file with this hash already exists in the materials table.
    Returns the existing material record if found, None otherwise.
    """
    with get_db() as conn:
        with conn.cursor() as cur:
            cur.execute(
                "SELECT id, title, file_hash FROM materials WHERE file_hash = %s",
                (file_hash,),
            )
            row = cur.fetchone()
            return dict(row) if row else None


def upload_to_storage(
    file_bytes: bytes, filename: str, content_type: str = "application/pdf"
) -> str:
    """
    Uploads a file to the local disk storage.
    Returns the public URL of the uploaded file.
    """
    return upload_file(file_bytes, filename, content_type)


def create_material_record(
    title: str,
    file_url: str,
    file_hash: str,
    doc_type: str,
    offering_id: Optional[str],
    uploader_id: str,
    file_size: int,
    page_count: Optional[int] = None,
    metadata: Optional[dict] = None,
) -> dict:
    """
    Inserts a new material record into the database.
    Returns the created record.
    """
    import json

    with get_db() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO materials
                    (title, file_url, file_hash, doc_type, offering_id,
                     uploader_id, file_size, page_count, metadata, status)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, 'pending')
                RETURNING *
                """,
                (
                    title,
                    file_url,
                    file_hash,
                    doc_type,
                    offering_id,
                    uploader_id,
                    file_size,
                    page_count,
                    json.dumps(metadata or {}),
                ),
            )
            row = cur.fetchone()
            conn.commit()
            return dict(row)


def get_download_url(material_id: str) -> str:
    """
    Gets the download URL for a material by its ID.
    Returns the file URL.
    """
    with get_db() as conn:
        with conn.cursor() as cur:
            cur.execute(
                "SELECT file_url FROM materials WHERE id = %s",
                (material_id,),
            )
            row = cur.fetchone()
            if not row:
                raise ValueError("Material not found")
            return row["file_url"]
