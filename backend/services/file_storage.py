"""
ClassDB — File Storage Service (Disk-Based)
Handles file uploads and deletions on local disk, served by Nginx.
"""

import os
import uuid

from backend.config import get_settings


def upload_file(file_bytes: bytes, filename: str, content_type: str = "application/pdf") -> str:
    """
    Saves a file to the local upload directory.
    Returns the public URL of the uploaded file.
    """
    settings = get_settings()

    # Ensure upload directory exists
    os.makedirs(settings.upload_dir, exist_ok=True)

    # Generate a unique filename to avoid collisions
    unique_name = f"{uuid.uuid4().hex}_{filename}"
    file_path = os.path.join(settings.upload_dir, unique_name)

    # Write file to disk
    with open(file_path, "wb") as f:
        f.write(file_bytes)

    # Return the public URL (served by Nginx at /uploads/)
    public_url = f"{settings.upload_url_prefix}/{unique_name}"
    return public_url


def resolve_path(file_url: str) -> str:
    """
    Maps a stored file URL back to its path on disk.

    Only the final URL segment is used, and it is reduced to a bare basename,
    so a crafted `file_url` cannot walk out of the upload directory.
    Raises ValueError if the resolved path would escape it anyway.
    """
    settings = get_settings()
    upload_dir = os.path.realpath(settings.upload_dir)
    filename = os.path.basename(file_url.rsplit("/", 1)[-1])
    if not filename:
        raise ValueError("File URL has no filename segment")

    path = os.path.realpath(os.path.join(upload_dir, filename))
    if os.path.dirname(path) != upload_dir:
        raise ValueError("Resolved file path escapes the upload directory")
    return path


def delete_file(file_url: str) -> None:
    """
    Deletes a file from the local upload directory.
    Silently ignores if the file doesn't exist.
    """
    try:
        path = resolve_path(file_url)
        if os.path.exists(path):
            os.remove(path)
    except (OSError, ValueError):
        pass  # Don't fail the request if file deletion fails
