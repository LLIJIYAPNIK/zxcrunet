import logging
from email.message import EmailMessage as MimeMessage
from typing import Protocol

import aiosmtplib

from zxcrunet.identity.application.ports import EmailMessage
from zxcrunet.shared.config import Environment, Settings

logger = logging.getLogger(__name__)


class SmtpEmailSender:
    """Sends a message right away over SMTP (STARTTLS or SMTPS). Used by the worker and CLI."""

    def __init__(self, settings: Settings) -> None:
        self._s = settings

    async def send(self, message: EmailMessage) -> None:
        host = self._s.smtp_host.strip()
        if not host:
            # Outside prod, log the body so confirmation links/codes are usable without Mailpit.
            # Never log bodies in production: they carry one-time secrets.
            if self._s.env == Environment.PROD:
                logger.warning(
                    "ZXC_SMTP_HOST is not configured — email NOT sent (to=%s, subject=%s)",
                    message.to,
                    message.subject,
                )
            else:
                logger.warning(
                    "ZXC_SMTP_HOST is not configured — logging email instead of sending "
                    "(to=%s, subject=%s)\n%s",
                    message.to,
                    message.subject,
                    message.text,
                )
            return

        mime = MimeMessage()
        mime["From"] = self._s.mail_from
        mime["To"] = message.to
        mime["Subject"] = message.subject
        mime.set_content(message.text)
        if message.html:
            mime.add_alternative(message.html, subtype="html")

        await aiosmtplib.send(
            mime,
            hostname=host,
            port=self._s.smtp_port,
            username=self._s.smtp_username or None,
            password=self._s.smtp_password or None,
            start_tls=self._s.smtp_start_tls,
            use_tls=self._s.smtp_use_tls,
            timeout=self._s.smtp_timeout_seconds,
        )


class EmailTask(Protocol):
    async def kiq(self, to: str, subject: str, text: str, html: str | None = None) -> object: ...


class QueuedMailer:
    """Puts the message on the Taskiq queue; the worker delivers it over SMTP."""

    def __init__(self, task: EmailTask) -> None:
        self._task = task

    async def send(self, message: EmailMessage) -> None:
        await self._task.kiq(message.to, message.subject, message.text, message.html)
