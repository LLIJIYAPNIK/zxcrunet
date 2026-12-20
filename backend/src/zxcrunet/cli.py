"""Management commands.

uv run python -m zxcrunet.cli create-owner owner@example.com
echo "secret" | uv run python -m zxcrunet.cli create-owner owner@example.com --password-stdin
uv run python -m zxcrunet.cli send-test-email you@example.com
uv run python -m zxcrunet.cli domains serving
uv run python -m zxcrunet.cli domains probe example.com
"""

import argparse
import asyncio
import getpass
import sys

from dishka import Scope

from zxcrunet.domains.application.use_cases import ProbeDomainTls, ServingHosts
from zxcrunet.identity.application.emails import EmailTemplates
from zxcrunet.identity.application.use_cases import CreateOwner
from zxcrunet.identity.infrastructure.mailer import SmtpEmailSender
from zxcrunet.main import make_container
from zxcrunet.shared.config import Settings
from zxcrunet.shared.domain.errors import AppError


async def create_owner(email: str, password: str | None) -> None:
    container = make_container(Settings())
    try:
        async with container(scope=Scope.REQUEST) as request:
            use_case = await request.get(CreateOwner)
            user = await use_case(email, password)
    finally:
        await container.close()
    print(f"Owner ready: {user.email} ({user.id})")


async def send_test_email(to: str) -> None:
    settings = Settings()
    if not settings.smtp_host.strip():
        msg = "ZXC_SMTP_HOST is empty — configure SMTP settings first"
        raise RuntimeError(msg)
    message = EmailTemplates(settings.public_url).test_email(to)
    await SmtpEmailSender(settings).send(message)
    print(f"Test email sent to {to} via {settings.smtp_host}:{settings.smtp_port}")


async def list_serving_domains() -> list[str]:
    container = make_container(Settings())
    try:
        async with container(scope=Scope.REQUEST) as request:
            use_case = await request.get(ServingHosts)
            return await use_case()
    finally:
        await container.close()


async def probe_domain_tls(host: str) -> str | None:
    container = make_container(Settings())
    try:
        async with container(scope=Scope.REQUEST) as request:
            use_case = await request.get(ProbeDomainTls)
            status = await use_case(host)
            return status.value if status is not None else None
    finally:
        await container.close()


def _build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="zxcrunet")
    sub = parser.add_subparsers(dest="command", required=True)

    owner = sub.add_parser("create-owner", help="create the product owner or promote a user")
    owner.add_argument("email")
    owner.add_argument("--password-stdin", action="store_true", help="read password from stdin")
    owner.add_argument(
        "--keep-password", action="store_true", help="promote an existing user, keep the password"
    )

    test_mail = sub.add_parser("send-test-email", help="send a test email via configured SMTP")
    test_mail.add_argument("to", help="recipient email address")

    domains = sub.add_parser("domains", help="custom domain helpers for host proxy/certbot")
    domains_sub = domains.add_subparsers(dest="domains_command", required=True)
    domains_sub.add_parser("serving", help="print verified and active custom domains, one per line")
    probe = domains_sub.add_parser(
        "probe", help="probe TLS for a verified custom domain and mark it active when ready"
    )
    probe.add_argument("host", help="custom domain hostname")
    return parser


def _run_domains(args: argparse.Namespace) -> int:
    try:
        if args.domains_command == "serving":
            for host in asyncio.run(list_serving_domains()):
                print(host)
            return 0
        status = asyncio.run(probe_domain_tls(args.host))
    except AppError as exc:
        print(f"Error: {exc.code}: {exc.message}", file=sys.stderr)
        return 1
    if status is None:
        print(f"Domain not serving: {args.host}", file=sys.stderr)
        return 1
    print(status)
    return 0


def main(argv: list[str] | None = None) -> int:
    args = _build_parser().parse_args(argv)

    if args.command == "send-test-email":
        try:
            asyncio.run(send_test_email(args.to))
        except Exception as exc:
            print(f"Error: {exc}", file=sys.stderr)
            return 1
        return 0

    if args.command == "domains":
        return _run_domains(args)

    password: str | None
    if args.keep_password:
        password = None
    elif args.password_stdin:
        password = sys.stdin.readline().rstrip("\n")
    else:
        password = getpass.getpass("Password: ")
    try:
        asyncio.run(create_owner(args.email, password))
    except AppError as exc:
        print(f"Error: {exc.code}: {exc.message}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
