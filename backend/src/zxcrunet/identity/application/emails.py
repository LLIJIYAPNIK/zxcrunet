"""Transactional email templates (Russian): plain text + HTML."""

from html import escape
from urllib.parse import urlencode

from zxcrunet.identity.application.ports import EmailMessage


def _render_html(
    *,
    title: str,
    lead: str,
    cta_label: str | None = None,
    cta_url: str | None = None,
    code: str | None = None,
    footer: str,
) -> str:
    code_block = ""
    if code is not None:
        safe_code = escape(code)
        code_block = (
            '<tr><td style="padding:20px 0 8px;">'
            '<div style="font-size:12px;letter-spacing:0.12em;text-transform:uppercase;'
            'color:#9aa3b2;margin-bottom:8px;">Код подтверждения</div>'
            '<div style="display:inline-block;padding:14px 24px;border-radius:10px;'
            "background:#141824;border:1px solid #2b3347;font-family:'JetBrains Mono',"
            "ui-monospace,SFMono-Regular,Menlo,monospace;font-size:28px;font-weight:700;"
            f'letter-spacing:0.28em;color:#d6ff4d;">{safe_code}</div>'
            "</td></tr>"
        )

    cta_block = ""
    if cta_label is not None and cta_url is not None:
        safe_url = escape(cta_url, quote=True)
        safe_label = escape(cta_label)
        cta_block = (
            '<tr><td style="padding:24px 0 12px;">'
            f'<a href="{safe_url}" style="display:inline-block;padding:13px 26px;'
            "border-radius:10px;background:#c8ff3d;color:#0b0d14;font-weight:700;"
            f'font-size:15px;text-decoration:none;">{safe_label}</a>'
            "</td></tr>"
            '<tr><td style="padding:0 0 8px;font-size:12px;line-height:1.5;color:#7e8799;'
            'word-break:break-all;">'
            f'Если кнопка не открывается, скопируйте ссылку:<br><a href="{safe_url}" '
            f'style="color:#a7b4cc;text-decoration:underline;">{safe_url}</a>'
            "</td></tr>"
        )

    return (
        "<!doctype html>"
        '<html lang="ru"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1">'
        f"<title>{escape(title)}</title></head>"
        '<body style="margin:0;padding:24px 12px;background:#090b10;'
        "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;"
        'color:#edf1f7;">'
        '<table role="presentation" width="100%" cellspacing="0" cellpadding="0">'
        '<tr><td align="center">'
        '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" '
        'style="max-width:520px;background:#10131d;border:1px solid #22283a;'
        'border-radius:16px;padding:32px 28px;">'
        "<tr><td style=\"padding-bottom:20px;font-family:'JetBrains Mono',ui-monospace,"
        'monospace;font-size:15px;font-weight:700;letter-spacing:0.06em;color:#c8ff3d;">'
        "zxcrunet</td></tr>"
        f'<tr><td style="font-size:22px;font-weight:700;line-height:1.3;color:#f5f7fb;'
        f'padding-bottom:12px;">{escape(title)}</td></tr>'
        f'<tr><td style="font-size:15px;line-height:1.6;color:#c3cad8;">{escape(lead)}</td></tr>'
        f"{code_block}"
        f"{cta_block}"
        '<tr><td style="padding-top:24px;border-top:1px solid #1e2434;font-size:13px;'
        f'line-height:1.5;color:#7e8799;">{escape(footer)}</td></tr>'
        "</table></td></tr></table></body></html>"
    )


class EmailTemplates:
    def __init__(self, public_url: str) -> None:
        self._base = public_url.rstrip("/")

    def _link(self, path: str, token: str) -> str:
        return f"{self._base}{path}?{urlencode({'token': token})}"

    def verify_email(self, to: str, token: str, code: str, ttl_hours: int) -> EmailMessage:
        link = self._link("/app/verify-email", token)
        return EmailMessage(
            to=to,
            subject="Подтвердите почту в zxcrunet",
            text=(
                "Здравствуйте!\n\n"
                "Чтобы подтвердить почту для zxcrunet, перейдите по ссылке:\n"
                f"{link}\n\n"
                f"Или введите код на странице подтверждения: {code}\n\n"
                f"Ссылка и код действуют {ttl_hours} ч. Если вы не регистрировались, "
                "просто проигнорируйте письмо.\n\n"
                "— zxcrunet"
            ),
            html=_render_html(
                title="Подтвердите почту",
                lead=(
                    "Чтобы завершить регистрацию в zxcrunet, нажмите кнопку ниже "
                    "или введите шестизначный код на странице подтверждения."
                ),
                code=code,
                cta_label="Подтвердить почту",
                cta_url=link,
                footer=(
                    f"Ссылка и код действуют {ttl_hours} ч. "
                    "Если вы не регистрировались в zxcrunet, просто проигнорируйте это письмо."
                ),
            ),
        )

    def reset_password(self, to: str, token: str, ttl_minutes: int) -> EmailMessage:
        link = self._link("/app/reset-password", token)
        return EmailMessage(
            to=to,
            subject="Сброс пароля в zxcrunet",
            text=(
                "Здравствуйте!\n\n"
                "Кто-то запросил сброс пароля для вашего аккаунта zxcrunet. "
                "Чтобы задать новый пароль, откройте ссылку:\n"
                f"{link}\n\n"
                f"Ссылка действует {ttl_minutes} мин. Если это были не вы, "
                "ничего делать не нужно: пароль останется прежним.\n\n"
                "— zxcrunet"
            ),
            html=_render_html(
                title="Сброс пароля",
                lead=(
                    "Кто-то запросил сброс пароля для вашего аккаунта zxcrunet. "
                    "Нажмите кнопку ниже, чтобы задать новый пароль."
                ),
                cta_label="Задать новый пароль",
                cta_url=link,
                footer=(
                    f"Ссылка действует {ttl_minutes} мин. "
                    "Если это были не вы, просто проигнорируйте письмо — пароль останется прежним."
                ),
            ),
        )

    def test_email(self, to: str) -> EmailMessage:
        return EmailMessage(
            to=to,
            subject="Проверка почты zxcrunet",
            text=(
                "Это тестовое письмо от zxcrunet.\n\n"
                "Если вы его получили, настройки SMTP и DNS-записи работают корректно.\n\n"
                "— zxcrunet"
            ),
            html=_render_html(
                title="Почта настроена",
                lead=(
                    "Это тестовое письмо от zxcrunet. Если вы его видите, "
                    "настройки SMTP и доставка работают корректно."
                ),
                footer="Отправлено командой zxcrunet.cli send-test-email.",
            ),
        )
