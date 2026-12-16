"""
ClassDB Backend Configuration
Loads environment variables from .env file using Pydantic Settings.
"""

import os
from functools import lru_cache

from dotenv import load_dotenv

load_dotenv()


class Settings:
    """Application settings loaded from environment variables."""

    # Database (self-hosted PostgreSQL)
    database_url: str = os.getenv(
        "DATABASE_URL",
        "postgresql://classdb:classdb@postgres:5432/classdb",
    )

    # JWT
    jwt_secret: str = os.getenv("JWT_SECRET", "change-me-in-production")
    jwt_algorithm: str = os.getenv("JWT_ALGORITHM", "HS256")
    jwt_expiration_minutes: int = int(os.getenv("JWT_EXPIRATION_MINUTES", "15"))

    # SMTP
    smtp_host: str = os.getenv("SMTP_HOST", "smtp.resend.com")
    smtp_port: int = int(os.getenv("SMTP_PORT", "587"))
    smtp_user: str = os.getenv("SMTP_USER", "")
    smtp_password: str = os.getenv("SMTP_PASSWORD", "")
    smtp_from_email: str = os.getenv("SMTP_FROM_EMAIL", "noreply@classdb.org")
    smtp_from_name: str = os.getenv("SMTP_FROM_NAME", "ClassDB")

    # App URLs
    frontend_url: str = os.getenv("FRONTEND_URL", "https://classdb.org")
    backend_url: str = os.getenv("BACKEND_URL", "https://classdb.org/api")
    cors_allowed_origins: list[str] = [
        origin.strip()
        for origin in os.getenv(
            "CORS_ALLOWED_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173,https://classdb.org,https://www.classdb.org",
        ).split(",")
        if origin.strip()
    ]

    # Auth/domain controls
    dev_mode: bool = os.getenv("DEV_MODE", "false").lower() == "true"
    allowed_domains: list[str] = [
        domain.strip().lower()
        for domain in os.getenv("ALLOWED_DOMAINS", "northwestern.edu").split(",")
        if domain.strip()
    ]

    # File Storage (disk-based)
    upload_dir: str = os.getenv("UPLOAD_DIR", "/data/uploads")
    # Public URL prefix for uploaded files (served by Nginx)
    upload_url_prefix: str = os.getenv("UPLOAD_URL_PREFIX", "https://classdb.org/uploads")
    max_file_size_mb: int = int(os.getenv("MAX_FILE_SIZE_MB", "10"))


INSECURE_JWT_SECRET = "change-me-in-production"


@lru_cache()
def get_settings() -> Settings:
    """
    Returns cached Settings instance.

    Refuses to start if JWT_SECRET was never set: the placeholder value is
    public, so tokens signed with it are forgeable by anyone.
    """
    settings = Settings()
    if settings.jwt_secret == INSECURE_JWT_SECRET:
        raise RuntimeError(
            "JWT_SECRET is missing or still the default placeholder. "
            "Generate one with `openssl rand -hex 32` and set it in .env."
        )
    return settings
