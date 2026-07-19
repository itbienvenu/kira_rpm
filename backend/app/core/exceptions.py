class KiraBaseException(Exception):
    def __init__(
        self,
        status_code: int,
        error_code: str,
        message: str,
        details: dict | None = None,
    ) -> None:
        self.status_code = status_code
        self.error_code = error_code
        self.message = message
        self.details = details or {}
        super().__init__(message)


class ClinicalException(KiraBaseException):
    def __init__(self, error_code: str, message: str, details: dict | None = None) -> None:
        super().__init__(400, error_code, message, details)


class AuthException(KiraBaseException):
    def __init__(
        self,
        error_code: str = "AUTH_FAILED",
        message: str = "Authentication failed",
        details: dict | None = None,
        status_code: int = 401,
    ) -> None:
        super().__init__(status_code, error_code, message, details)


class ForbiddenException(KiraBaseException):
    def __init__(
        self,
        error_code: str = "FORBIDDEN",
        message: str = "Not allowed to access this resource",
        details: dict | None = None,
    ) -> None:
        super().__init__(403, error_code, message, details)


class ResourceNotFoundException(KiraBaseException):
    def __init__(
        self,
        error_code: str = "NOT_FOUND",
        message: str = "Resource not found",
        details: dict | None = None,
    ) -> None:
        super().__init__(404, error_code, message, details)
