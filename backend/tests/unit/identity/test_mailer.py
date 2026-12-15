from email.message import EmailMessage as MimeMessage
from unittest.mock import AsyncMock

import aiosmtplib
import pytest

from zxcrunet.identity.application.emails import EmailTemplates
from zxcrunet.identity.application.ports import EmailMessage
from zxcrunet.identity.infrastructure.mailer import SmtpEmailSender
from zxcrunet.shared.config import Environment, Settings


def test_verify_email_template_contains_link_code_and_html() -> None:
    templates = EmailTemplates("https://zxc.ru.net/")

    message = templates.verify_email("anna@example.com", "tok&123", "482910", 48)

    assert message.to == "anna@example.com"
    assert "https://zxc.ru.net/app/verify-email?token=tok%26123" in message.text
    assert "482910" in message.text
    assert message.html is not None
    assert "482910" in message.html
    assert "https://zxc.ru.net/app/verify-email?token=tok%26123" in message.html
    assert "zxcrunet" in message.html


def test_reset_password_and_test_email_have_html() -> None:
    templates = EmailTemplates("https://zxc.ru.net")

    reset = templates.reset_password("anna@example.com", "reset-tok", 60)
    probe = templates.test_email("anna@example.com")

    assert reset.html is not None
    assert "reset-tok" in reset.html
    assert probe.html is not None
    assert "zxcrunet" in probe.html


async def test_smtp_sender_logs_body_in_dev_when_host_empty(
    monkeypatch: pytest.MonkeyPatch, caplog: pytest.LogCaptureFixture
) -> None:
    send_mock = AsyncMock()
    monkeypatch.setattr(aiosmtplib, "send", send_mock)
    sender = SmtpEmailSender(Settings(env=Environment.DEV, smtp_host=""))

    with caplog.at_level("WARNING"):
        await sender.send(EmailMessage("anna@example.com", "Subject", "Secret code: 123456"))

    send_mock.assert_not_awaited()
    assert "123456" in caplog.text


async def test_smtp_sender_hides_body_in_prod_when_host_empty(
    monkeypatch: pytest.MonkeyPatch, caplog: pytest.LogCaptureFixture
) -> None:
    send_mock = AsyncMock()
    monkeypatch.setattr(aiosmtplib, "send", send_mock)
    sender = SmtpEmailSender(Settings(env=Environment.PROD, smtp_host="  "))

    with caplog.at_level("WARNING"):
        await sender.send(EmailMessage("anna@example.com", "Subject", "Secret code: 123456"))

    send_mock.assert_not_awaited()
    assert "anna@example.com" in caplog.text
    assert "123456" not in caplog.text


async def test_smtp_sender_sends_multipart_html_and_normalizes_empty_creds(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    send_mock = AsyncMock()
    monkeypatch.setattr(aiosmtplib, "send", send_mock)
    sender = SmtpEmailSender(
        Settings(
            env=Environment.PROD,
            smtp_host="smtp.example.com",
            smtp_port=465,
            smtp_username="",
            smtp_password="",
            smtp_start_tls=False,
            smtp_use_tls=True,
            smtp_timeout_seconds=10.0,
        )
    )

    await sender.send(EmailMessage("anna@example.com", "Hi", "Plain body", "<p>HTML body</p>"))

    send_mock.assert_awaited_once()
    mime = send_mock.call_args.args[0]
    assert isinstance(mime, MimeMessage)
    assert mime.is_multipart()
    parts = {part.get_content_type(): part.get_content() for part in mime.iter_parts()}
    assert "Plain body" in parts["text/plain"]
    assert "<p>HTML body</p>" in parts["text/html"]
    assert send_mock.call_args.kwargs == {
        "hostname": "smtp.example.com",
        "port": 465,
        "username": None,
        "password": None,
        "start_tls": False,
        "use_tls": True,
        "timeout": 10.0,
    }
