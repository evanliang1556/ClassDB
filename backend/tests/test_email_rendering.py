"""
Checks the magic-link email actually renders.

The previous template was a bare <div> with dark text and no background, so any
client in dark mode drew a dark backdrop behind near-black text and the message
was invisible. These tests capture the real MIME message that send_magic_link_email
hands to SMTP -- no network -- and assert the structural properties that made it
fail before.
"""

import os
from html.parser import HTMLParser

import pytest

os.environ.setdefault("JWT_SECRET", "test-secret-not-the-placeholder")
os.environ.setdefault("UPLOAD_DIR", "/tmp/classdb-test-uploads")

from backend.services import auth_service  # noqa: E402

MAGIC_LINK = "https://classdb.org/verify?token=abc.def.ghi"


class _FakeSMTP:
    """Stand-in for smtplib.SMTP that records the message instead of sending."""

    sent = []

    def __init__(self, host, port):
        self.host, self.port = host, port

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        return False

    def starttls(self):
        pass

    def login(self, user, password):
        pass

    def sendmail(self, sender, to, body):
        _FakeSMTP.sent.append({"sender": sender, "to": to, "body": body})


class _TagBalance(HTMLParser):
    """Tracks unclosed tags so we can assert the markup is well formed."""

    VOID = {"meta", "br", "img", "hr", "input", "link", "area", "base", "col"}

    def __init__(self):
        super().__init__()
        self.stack = []
        self.mismatched = []

    def handle_starttag(self, tag, attrs):
        if tag not in self.VOID:
            self.stack.append(tag)

    def handle_endtag(self, tag):
        if self.stack and self.stack[-1] == tag:
            self.stack.pop()
        elif tag in self.stack:
            while self.stack and self.stack.pop() != tag:
                self.mismatched.append(tag)
        else:
            self.mismatched.append(tag)


@pytest.fixture()
def message(monkeypatch):
    """Sends one email through the fake SMTP and returns the parsed message."""
    import email as email_lib

    _FakeSMTP.sent.clear()
    monkeypatch.setattr(auth_service.smtplib, "SMTP", _FakeSMTP)
    auth_service.send_magic_link_email("student@northwestern.edu", MAGIC_LINK)

    assert len(_FakeSMTP.sent) == 1, "expected exactly one message"
    return email_lib.message_from_string(_FakeSMTP.sent[0]["body"])


def _html_part(message):
    for part in message.walk():
        if part.get_content_type() == "text/html":
            return part.get_payload(decode=True).decode("utf-8")
    pytest.fail("no text/html part found")


# ------------------------------------------------------------------
# MIME structure
# ------------------------------------------------------------------


def test_message_is_multipart_alternative_with_html_last(message):
    assert message.get_content_type() == "multipart/alternative"
    types = [p.get_content_type() for p in message.walk() if not p.is_multipart()]
    # Clients pick the last part they understand, so HTML must come after plain.
    assert types == ["text/plain", "text/html"]


def test_both_parts_contain_the_link(message):
    for part in message.walk():
        if part.is_multipart():
            continue
        assert MAGIC_LINK in part.get_payload(decode=True).decode("utf-8")


def test_subject_and_from_are_set(message):
    assert message["Subject"]
    assert "<" in message["From"] and ">" in message["From"]


# ------------------------------------------------------------------
# The regressions that made it invisible
# ------------------------------------------------------------------


def test_html_is_a_complete_document(message):
    html = _html_part(message)
    assert html.lstrip().lower().startswith("<!doctype html>")
    for tag in ("<html", "<head", "<body", "</html>"):
        assert tag in html.lower(), f"missing {tag}"


def test_declares_a_colour_scheme(message):
    """Without this, Gmail and Apple Mail force-invert the palette."""
    html = _html_part(message).lower()
    assert 'name="color-scheme"' in html
    assert 'name="supported-color-schemes"' in html


def test_body_and_containers_set_an_explicit_background(message):
    """
    The original bug: dark text with no background, relying on the client
    defaulting to white. In dark mode it rendered dark-on-dark.
    """
    html = _html_part(message)
    body_start = html.index("<body")
    body_tag = html[body_start:html.index(">", body_start)]
    assert "background-color:" in body_tag, "body must set its own background"
    # bgcolor duplicates background-color for Outlook's Word engine.
    assert html.count("bgcolor=") >= 3


def test_layout_uses_tables_not_divs(message):
    """Outlook's Word engine ignores divs for layout but honours tables."""
    html = _html_part(message)
    assert html.count("<table") >= 3
    assert 'role="presentation"' in html


def test_no_background_shorthand(message):
    """Some clients strip `background:`; only `background-color:` is reliable."""
    html = _html_part(message)
    assert "background:" not in html


def test_html_is_well_formed(message):
    parser = _TagBalance()
    parser.feed(_html_part(message))
    assert not parser.mismatched, f"mismatched closing tags: {parser.mismatched}"
    assert not parser.stack, f"unclosed tags: {parser.stack}"
