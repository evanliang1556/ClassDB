"""
ClassDB — Materials Router
Endpoints for uploading, downloading, and managing study materials.
"""

import logging
import os

from fastapi import APIRouter, HTTPException, UploadFile, File, Form, Depends
from fastapi.responses import FileResponse
from typing import Optional

from backend.config import get_settings
from backend.routers.deps import current_session
from backend.services.file_storage import resolve_path, delete_file
from backend.services.storage_service import (
    compute_file_hash,
    check_duplicate_hash,
    upload_to_storage,
    create_material_record,
    get_download_url,
)

router = APIRouter()
logger = logging.getLogger(__name__)


@router.post("/upload")
async def upload_material(
    file: UploadFile = File(...),
    title: str = Form(...),
    doc_type: str = Form("study_guide"),
    offering_id: Optional[str] = Form(None),
    custom_course: Optional[str] = Form(None),
    custom_professor: Optional[str] = Form(None),
    custom_term: Optional[str] = Form(None),
    honesty_attestation: bool = Form(...),
    session: dict = Depends(current_session),
):
    """
    Upload a PDF study material.
    1. Validate file type and size
    2. Compute SHA-256 hash and check for duplicates
    3. Upload to disk storage
    4. Create a material record in the database
    """
    user_id = session.get("user_id")
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid session")

    # Step 1: Validate attestation
    if not honesty_attestation:
        raise HTTPException(
            status_code=400,
            detail="You must attest that this material does not violate academic integrity policies.",
        )

    # Step 2: Validate file
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are accepted.")

    settings = get_settings()
    max_bytes = settings.max_file_size_mb * 1024 * 1024

    file_bytes = await file.read()
    if len(file_bytes) > max_bytes:
        raise HTTPException(
            status_code=400,
            detail=f"File exceeds the {settings.max_file_size_mb}MB size limit.",
        )

    # Step 3: Compute hash and check duplicates
    file_hash = compute_file_hash(file_bytes)
    existing = check_duplicate_hash(file_hash)
    if existing:
        raise HTTPException(
            status_code=409,
            detail="This file has already been uploaded to ClassDB.",
        )

    # Step 4: Upload to storage
    try:
        file_url = upload_to_storage(
            file_bytes, file.filename, content_type="application/pdf"
        )
    except Exception:
        logger.exception("Storage upload failed for %r", file.filename)
        raise HTTPException(status_code=500, detail="Upload failed. Please try again.")

    # Step 5: Create material record
    try:
        meta = {}
        if custom_course: meta["custom_course"] = custom_course
        if custom_professor: meta["custom_professor"] = custom_professor
        if custom_term: meta["custom_term"] = custom_term

        material = create_material_record(
            title=title,
            file_url=file_url,
            file_hash=file_hash,
            doc_type=doc_type,
            offering_id=offering_id if offering_id else None,
            uploader_id=user_id,
            file_size=len(file_bytes),
            metadata=meta if meta else None,
        )
    except Exception:
        # The file is already on disk at this point. Remove it, or a failed
        # insert leaves an orphan that nothing references and nothing cleans up.
        delete_file(file_url)
        logger.exception("Failed to create material record for uploader %s", user_id)
        raise HTTPException(
            status_code=500, detail="Could not save the material. Please try again."
        )

    return {
        "message": "Successfully uploaded! Waiting for approval.",
        "material": {
            "id": material["id"],
            "title": material["title"],
            "doc_type": material["doc_type"],
        },
    }


@router.get("/{material_id}/download")
async def download_material(
    material_id: str,
    session: dict = Depends(current_session),
):
    """
    Streams a material's PDF to the authenticated caller.

    The file is served by the API, not by Nginx, so that a session token is
    required for every byte. Files on disk are never publicly reachable.
    """
    try:
        file_url = get_download_url(material_id)
        path = resolve_path(file_url)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

    if not os.path.exists(path):
        raise HTTPException(status_code=404, detail="File is missing from storage")

    # Stored names are "<uuid>_<original>.pdf"; show the original to the user.
    _, _, original_name = os.path.basename(path).partition("_")
    return FileResponse(
        path,
        media_type="application/pdf",
        filename=original_name or os.path.basename(path),
    )
