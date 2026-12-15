from zxcrunet.shared.domain.errors import (
    ConflictError,
    ForbiddenError,
    InvalidInputError,
    NotAuthenticatedError,
)


class InvalidEmailError(InvalidInputError):
    code = "invalid_email"


class WeakPasswordError(InvalidInputError):
    code = "weak_password"


class EmailTakenError(ConflictError):
    code = "email_taken"


class InvalidCredentialsError(NotAuthenticatedError):
    code = "invalid_credentials"


class InvalidTokenError(InvalidInputError):
    code = "invalid_token"


class InvalidCodeError(InvalidInputError):
    code = "invalid_code"


class EmailNotVerifiedError(ForbiddenError):
    code = "email_not_verified"


class UserBlockedError(ForbiddenError):
    code = "user_blocked"


class OwnerProtectedError(ForbiddenError):
    """The product owner cannot be blocked or demoted from the admin panel."""

    code = "owner_protected"


class NotOwnerError(ForbiddenError):
    """The admin panel is for the product owner only."""

    code = "owner_only"
