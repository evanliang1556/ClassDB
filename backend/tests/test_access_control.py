"""
Checks for the access-control fixes: bearer parsing, login throttle, path
containment, and the fact that the previously-open endpoints now require auth.

Run with:  pytest backend/tests
"""

import os

import pytest

# get_settings() refuses the placeholder secret, so set a real one before import.
os.environ.setdefault("JWT_SECRET", "test-secret-not-the-placeholder")
os.environ.setdefault("UPLOAD_DIR", "/tmp/classdb-test-uploads")

from fastapi.testclient import TestClient  # noqa: E402

from backend.config import INSECURE_JWT_SECRET, Settings  # noqa: E402
from backend.main import app  # noqa: E402
from backend.services import auth_service  # noqa: E402
from backend.services.file_storage import resolve_path  # noqa: E402

client = TestClient(app)


# ------------------------------------------------------------------
# Bearer header parsing
# ------------------------------------------------------------------


def test_bearer_token_accepts_valid_header():
    assert auth_service.bearer_token("Bearer abc.def.ghi") == "abc.def.ghi"
    assert auth_service.bearer_token("bearer abc") == "abc"


@pytest.mark.parametrize("header", ["", "abc.def", "Basic abc", "Bearer", "Bearer   "])
def test_bearer_token_rejects_malformed_headers(header):
    with pytest.raises(ValueError):
        auth_service.bearer_token(header)


# ------------------------------------------------------------------
# Login throttle
# ------------------------------------------------------------------


def test_login_rate_limit_blocks_second_request_in_window():
    auth_service._last_login_request.clear()
    auth_service.check_login_rate_limit("a@northwestern.edu")

    with pytest.raises(ValueError):
        auth_service.check_login_rate_limit("a@northwestern.edu")

    # A different address is unaffected.
    auth_service.check_login_rate_limit("b@northwestern.edu")


# ------------------------------------------------------------------
# Upload path containment
# ------------------------------------------------------------------


def test_resolve_path_stays_inside_upload_dir():
    upload_dir = os.path.realpath(Settings().upload_dir)
    resolved = resolve_path("https://classdb.net/uploads/abc123_notes.pdf")
    assert resolved == os.path.join(upload_dir, "abc123_notes.pdf")


@pytest.mark.parametrize(
    "hostile_url",
    [
        "https://classdb.net/uploads/../../../../etc/passwd",
        "https://classdb.net/uploads/%2e%2e/etc/passwd",
        "https://classdb.net/uploads/",
    ],
)
def test_resolve_path_rejects_traversal(hostile_url):
    upload_dir = os.path.realpath(Settings().upload_dir)
    try:
        resolved = resolve_path(hostile_url)
    except ValueError:
        return  # rejected outright, which is the desired outcome
    # Otherwise it must still be contained in the upload directory.
    assert os.path.dirname(resolved) == upload_dir


# ------------------------------------------------------------------
# Endpoints that used to be open
# ------------------------------------------------------------------


@pytest.mark.parametrize(
    "path",
    [
        "/search/materials",
        "/search/filters",
        "/offerings/",
        "/auth/me",
        "/materials/00000000-0000-0000-0000-000000000000/download",
    ],
)
def test_protected_endpoints_reject_anonymous_requests(path):
    response = client.get(path)
    assert response.status_code in (401, 403), (
        f"{path} answered {response.status_code} without a token"
    )


def test_protected_endpoints_reject_garbage_tokens():
    response = client.get(
        "/search/materials", headers={"Authorization": "Bearer not-a-jwt"}
    )
    assert response.status_code == 401


def test_authenticated_download_serves_the_pdf(tmp_path, monkeypatch):
    """
    The whole point of the change: files left the public Nginx path, so an
    authenticated request must still get the actual bytes back.
    """
    from backend.routers import materials as materials_router

    monkeypatch.setattr(Settings, "upload_dir", str(tmp_path))
    pdf = tmp_path / "deadbeef_midterm-notes.pdf"
    pdf.write_bytes(b"%PDF-1.4 fake pdf body")

    # Stand in for the DB lookup; storage layout is what's under test here.
    monkeypatch.setattr(
        materials_router,
        "get_download_url",
        lambda material_id: f"https://classdb.net/uploads/{pdf.name}",
    )

    token = auth_service.create_session_token("student@northwestern.edu", "user-1")
    response = client.get(
        "/materials/11111111-1111-1111-1111-111111111111/download",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert response.content == b"%PDF-1.4 fake pdf body"
    assert response.headers["content-type"] == "application/pdf"
    # Original filename is restored, uuid prefix stripped.
    assert "midterm-notes.pdf" in response.headers["content-disposition"]


def test_session_token_accepts_uuid_user_id():
    """
    Regression: psycopg returns uuid.UUID for UUID columns, and a JWT payload
    must be JSON-serializable. Passing the raw UUID used to raise TypeError,
    which made every magic-link verification fail with a 500.
    """
    import uuid

    user_id = uuid.uuid4()
    token = auth_service.create_session_token("student@northwestern.edu", user_id)
    payload = auth_service.verify_session_token(token)

    assert payload["user_id"] == str(user_id)
    assert isinstance(payload["user_id"], str)


def test_health_check_stays_public():
    assert client.get("/health").status_code == 200


# ------------------------------------------------------------------
# Secret guard
# ------------------------------------------------------------------


def test_placeholder_secret_is_rejected(monkeypatch):
    """
    get_settings() must refuse to hand out a config still using the public
    placeholder secret. Settings resolves env vars at import time into class
    attributes, so the placeholder is injected there rather than via setenv.
    """
    from backend import config

    monkeypatch.setattr(Settings, "jwt_secret", INSECURE_JWT_SECRET)
    config.get_settings.cache_clear()
    with pytest.raises(RuntimeError):
        config.get_settings()

    monkeypatch.undo()
    config.get_settings.cache_clear()
    assert config.get_settings().jwt_secret != INSECURE_JWT_SECRET
