from dataclasses import dataclass
from enum import StrEnum
from typing import Protocol
from uuid import UUID


class PasswordHasher(Protocol):
    def hash(self, password: str) -> str: ...

    def verify(self, password_hash: str, password: str) -> bool: ...

    def needs_rehash(self, password_hash: str) -> bool: ...


class SessionStore(Protocol):
    """Server-side sessions. Only a hash of the token is stored."""

    async def create(self, user_id: UUID, ttl_seconds: int) -> str: ...

    async def get_user_id(self, token: str) -> UUID | None: ...

    async def delete(self, token: str) -> None: ...

    async def delete_all(self, user_id: UUID) -> None: ...


class TokenPurpose(StrEnum):
    VERIFY_EMAIL = "verify_email"
    RESET_PASSWORD = "reset_password"  # noqa: S105 — a purpose name, not a secret


@dataclass(frozen=True, slots=True)
class IssuedVerification:
    """Raw link token and 6-digit code for one verification email; never stored in plain text."""

    token: str
    code: str


class OneTimeTokenStore(Protocol):
    async def issue(self, purpose: TokenPurpose, user_id: UUID, ttl_seconds: int) -> str: ...

    async def consume(self, purpose: TokenPurpose, token: str) -> UUID | None:
        """Return the user id and invalidate the token; None if unknown or expired."""

    async def issue_verification(self, user_id: UUID, ttl_seconds: int) -> IssuedVerification:
        """Issue a fresh link token + 6-digit code, invalidating any earlier unused pair."""

    async def consume_verification_token(self, token: str) -> UUID | None:
        """Consume the link token (and its paired code); None if unknown or expired."""

    async def consume_verification_code(self, user_id: UUID, code: str) -> bool:
        """Check the 6-digit code for `user_id`, consuming both code and link on success."""


@dataclass(frozen=True, slots=True)
class EmailMessage:
    to: str
    subject: str
    text: str
    html: str | None = None


class Mailer(Protocol):
    async def send(self, message: EmailMessage) -> None: ...
