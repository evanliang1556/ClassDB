"""
ClassDB — Authentication Service
Handles .edu email validation, JWT magic link generation, SMTP sending, and token verification.
"""

import smtplib
import time
from datetime import datetime, timedelta, timezone
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from typing import Optional

from email_validator import validate_email, EmailNotValidError
from jose import jwt, JWTError

from backend.config import get_settings
from backend.database import get_db


def validate_edu_email(email: str) -> str:
    """
    Validates that an email is:
    1. Syntactically correct
    2. Has valid MX records (can receive mail)
    3. Belongs to an allowed .edu domain

    Returns the normalized email string.
    Raises ValueError with a descriptive message on failure.
    """
    try:
        result = validate_email(email, check_deliverability=True)
        normalized_email = result.normalized
    except EmailNotValidError as e:
        raise ValueError(f"Invalid email address: {str(e)}")

    # Extract domain and check against allowed list
    settings = get_settings()
    domain = normalized_email.split("@")[1].lower()
    if not settings.dev_mode and not any(
        domain == allowed or domain.endswith(f".{allowed}")
        for allowed in settings.allowed_domains
    ):
        raise ValueError(
            "Only emails from the following domains are allowed: "
            f"{', '.join(settings.allowed_domains)}"
        )

    return normalized_email


def create_magic_link_token(email: str) -> str:
    """
    Generates a JWT token containing the user's email and a 15-minute expiration.
    This token is embedded in the magic link URL.
    """
    settings = get_settings()
    payload = {
        "sub": email,
        "type": "magic_link",
        "exp": datetime.now(timezone.utc)
        + timedelta(minutes=settings.jwt_expiration_minutes),
        "iat": datetime.now(timezone.utc),
    }
    return jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)


def create_session_token(email: str, user_id: str) -> str:
    """
    Creates a session JWT for an authenticated user (longer expiry).

    user_id is coerced to str because psycopg returns uuid.UUID for UUID
    columns, and a JWT payload has to be JSON-serializable.
    """
    settings = get_settings()
    payload = {
        "sub": email,
        "user_id": str(user_id),
        "type": "session",
        "exp": datetime.now(timezone.utc) + timedelta(hours=24),
        "iat": datetime.now(timezone.utc),
    }
    return jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)


def verify_magic_link_token(token: str) -> dict:
    """
    Decodes and validates a magic link JWT.
    Returns the payload dict if valid.
    Raises ValueError if invalid or expired.
    """
    settings = get_settings()
    try:
        payload = jwt.decode(
            token, settings.jwt_secret, algorithms=[settings.jwt_algorithm]
        )
        if payload.get("type") != "magic_link":
            raise ValueError("Invalid token type")
        return payload
    except JWTError as e:
        raise ValueError(f"Invalid or expired magic link: {str(e)}")


def verify_session_token(token: str) -> dict:
    """
    Decodes and validates a session JWT.
    Returns the payload dict if valid.
    Raises ValueError if invalid or expired.
    """
    settings = get_settings()
    try:
        payload = jwt.decode(
            token, settings.jwt_secret, algorithms=[settings.jwt_algorithm]
        )
        if payload.get("type") != "session":
            raise ValueError("Invalid token type")
        return payload
    except JWTError as e:
        raise ValueError(f"Invalid or expired session: {str(e)}")


def bearer_token(authorization: str) -> str:
    """
    Extracts the token from an `Authorization: Bearer <token>` header.
    Raises ValueError if the header is malformed.
    """
    scheme, _, token = authorization.partition(" ")
    if scheme.lower() != "bearer" or not token.strip():
        raise ValueError("Authorization header must be in the form `Bearer <token>`")
    return token.strip()


def require_session(authorization: str) -> dict:
    """
    Validates an Authorization header and returns the session payload.
    Raises ValueError if the header or token is invalid.
    """
    return verify_session_token(bearer_token(authorization))


# ponytail: in-process login throttle. Ceiling: state is per-worker and resets on
# restart, so N gunicorn workers allow N sends per window. Sufficient at MVP scale;
# upgrade path is a `login_attempts` table or Redis if abuse shows up in the logs.
LOGIN_WINDOW_SECONDS = 60
_last_login_request: dict[str, float] = {}


def check_login_rate_limit(email: str) -> None:
    """
    Rejects a magic link request if one was already sent for this email inside
    the current window. Raises ValueError when throttled.
    """
    global _last_login_request

    now = time.monotonic()
    # Drop expired entries so the dict can't grow without bound.
    _last_login_request = {
        addr: sent
        for addr, sent in _last_login_request.items()
        if now - sent < LOGIN_WINDOW_SECONDS
    }

    last_sent = _last_login_request.get(email)
    if last_sent is not None:
        wait = int(LOGIN_WINDOW_SECONDS - (now - last_sent)) + 1
        raise ValueError(
            f"A magic link was just sent to this address. Try again in {wait}s."
        )

    _last_login_request[email] = now


def send_magic_link_email(email: str, magic_link: str) -> None:
    """
    Sends the magic link verification email via SMTP.
    """
    settings = get_settings()

    msg = MIMEMultipart("alternative")
    msg["Subject"] = "Verify your ClassDB email"
    msg["From"] = f"{settings.smtp_from_name} <{settings.smtp_from_email}>"
    msg["To"] = email

    # Plain text fallback
    text_body = f"""Welcome to ClassDB!

You're one click away from signing in.
Verify your email by opening this secure link:

{magic_link}

This link expires in {settings.jwt_expiration_minutes} minutes.

If you did not request this email, you can ignore it safely.
"""

    # HTML email body.
    #
    # Deliberately old-fashioned: a full document with table layout, inline
    # styles, and bgcolor attributes duplicating every background-color.
    # Reasons, learned the hard way:
    #   * The previous version was a bare <div> with dark text and no
    #     background, so any client in dark mode drew a dark backdrop behind
    #     near-black text and the whole message vanished.
    #   * color-scheme/supported-color-schemes tell Gmail and Apple Mail the
    #     palette is intentional, which stops them force-inverting it.
    #   * Outlook renders with the Word engine: it ignores divs for layout and
    #     most modern CSS, but honours tables and bgcolor.
    #   * background-color is written out in full; the `background` shorthand
    #     gets stripped by some clients.
    html_body = f"""\
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="dark light">
<meta name="supported-color-schemes" content="dark light">
<title>Verify your ClassDB email</title>
</head>
<body style="margin:0; padding:0; background-color:#0b1220;">

<div style="display:none; max-height:0; overflow:hidden; opacity:0;">
  Your ClassDB sign-in link expires in {settings.jwt_expiration_minutes} minutes.
</div>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
       bgcolor="#0b1220" style="background-color:#0b1220; margin:0; padding:0;">
  <tr>
    <td align="center" style="padding:32px 16px;">

      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="600"
             style="width:100%; max-width:600px;">

        <!-- Wordmark -->
        <tr>
          <td align="center" style="padding-bottom:24px; font-family:Arial,Helvetica,sans-serif; font-size:24px; font-weight:bold; color:#ffffff;">
            Class<span style="color:#38bdf8;">DB</span>
          </td>
        </tr>

        <!-- Card -->
        <tr>
          <td bgcolor="#111b2e" style="background-color:#111b2e; border:1px solid #1e2c42; border-radius:16px; padding:36px 32px; font-family:Arial,Helvetica,sans-serif;">

            <h1 style="margin:0 0 12px; font-size:22px; line-height:1.3; font-weight:bold; color:#ffffff;">
              Verify your email
            </h1>
            <p style="margin:0 0 8px; font-size:15px; line-height:1.6; color:#cbd5e1;">
              You're one click away from signing in to ClassDB.
            </p>
            <p style="margin:0 0 28px; font-size:14px; line-height:1.6; color:#94a3b8;">
              For your security, this link expires in {settings.jwt_expiration_minutes} minutes.
            </p>

            <!-- Button: table cell carries the colour so Outlook renders it -->
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto;">
              <tr>
                <td align="center" bgcolor="#2563eb" style="background-color:#2563eb; border-radius:10px;">
                  <a href="{magic_link}" target="_blank"
                     style="display:inline-block; padding:15px 34px; font-family:Arial,Helvetica,sans-serif; font-size:16px; font-weight:bold; line-height:1; color:#ffffff; text-decoration:none; border-radius:10px;">
                    Verify my email
                  </a>
                </td>
              </tr>
            </table>

            <!-- Fallback link -->
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:32px;">
              <tr>
                <td style="border-top:1px solid #1e2c42; padding-top:20px; font-family:Arial,Helvetica,sans-serif;">
                  <p style="margin:0 0 8px; font-size:13px; line-height:1.6; color:#94a3b8;">
                    If the button doesn't work, paste this into your browser:
                  </p>
                  <p style="margin:0; font-size:12px; line-height:1.5; word-break:break-all;">
                    <a href="{magic_link}" style="color:#38bdf8; text-decoration:underline;">{magic_link}</a>
                  </p>
                </td>
              </tr>
            </table>

          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td align="center" style="padding:24px 12px 0; font-family:Arial,Helvetica,sans-serif; font-size:12px; line-height:1.6; color:#64748b;">
            <p style="margin:0 0 6px; color:#64748b;">ClassDB — verified study materials from your peers.</p>
            <p style="margin:0; color:#64748b;">If you didn't request this email, you can safely ignore it.</p>
          </td>
        </tr>

      </table>

    </td>
  </tr>
</table>

</body>
</html>
"""

    msg.attach(MIMEText(text_body, "plain"))
    msg.attach(MIMEText(html_body, "html"))

    with smtplib.SMTP(settings.smtp_host, settings.smtp_port) as server:
        server.starttls()
        server.login(settings.smtp_user, settings.smtp_password)
        server.sendmail(settings.smtp_from_email, email, msg.as_string())


def get_or_create_user(email: str) -> dict:
    """
    Finds an existing user by email, or creates a new one.
    Returns the user record dict.
    """
    with get_db() as conn:
        with conn.cursor() as cur:
            # Check if user exists
            cur.execute("SELECT * FROM users WHERE email = %s", (email,))
            user = cur.fetchone()
            if user:
                return dict(user)

            # Find the university by domain
            domain = email.split("@")[1].lower()
            cur.execute(
                "SELECT id FROM universities WHERE domain = %s",
                (domain,),
            )
            uni = cur.fetchone()
            university_id = uni["id"] if uni else None

            # Create new user
            cur.execute(
                """
                INSERT INTO users (email, is_verified, role, university_id)
                VALUES (%s, false, 'student', %s)
                RETURNING *
                """,
                (email, university_id),
            )
            new_user = cur.fetchone()
            conn.commit()
            return dict(new_user)


def mark_user_verified(email: str) -> dict:
    """
    Sets is_verified = true for the given user email.
    Returns the updated user record.
    """
    with get_db() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                UPDATE users SET is_verified = true, updated_at = NOW()
                WHERE email = %s
                RETURNING *
                """,
                (email,),
            )
            user = cur.fetchone()
            conn.commit()
            if not user:
                raise ValueError("User not found")
            return dict(user)
