"""LegalMind India — Custom Exception Hierarchy.

Every exception has a meaningful type, HTTP status code, and error code
for consistent API error responses.
"""

from typing import Any


class LegalMindError(Exception):
    """Base exception for all LegalMind application errors."""

    status_code: int = 500
    error_code: str = "INTERNAL_ERROR"
    detail: str = "An unexpected error occurred."

    def __init__(self, detail: str | None = None, **kwargs: Any) -> None:
        self.detail = detail or self.__class__.detail
        self.extra = kwargs
        super().__init__(self.detail)


# ── Authentication & Authorization ───────────────────────────────


class AuthenticationError(LegalMindError):
    """Invalid or missing authentication credentials."""

    status_code = 401
    error_code = "AUTHENTICATION_ERROR"
    detail = "Could not validate credentials."


class InvalidTokenError(AuthenticationError):
    """JWT token is invalid, expired, or malformed."""

    error_code = "INVALID_TOKEN"
    detail = "Token is invalid or expired."


class InsufficientPermissionsError(LegalMindError):
    """User does not have the required role/permission."""

    status_code = 403
    error_code = "INSUFFICIENT_PERMISSIONS"
    detail = "You do not have permission to perform this action."


# ── Resource Errors ──────────────────────────────────────────────


class NotFoundError(LegalMindError):
    """Requested resource does not exist."""

    status_code = 404
    error_code = "NOT_FOUND"
    detail = "Resource not found."


class ContractNotFoundError(NotFoundError):
    """Contract does not exist or user lacks access."""

    error_code = "CONTRACT_NOT_FOUND"
    detail = "Contract not found."


class UserNotFoundError(NotFoundError):
    """User does not exist."""

    error_code = "USER_NOT_FOUND"
    detail = "User not found."


class TemplateNotFoundError(NotFoundError):
    """Contract template not found."""

    error_code = "TEMPLATE_NOT_FOUND"
    detail = "Template not found."


class OrganizationNotFoundError(NotFoundError):
    """Organization does not exist."""

    error_code = "ORGANIZATION_NOT_FOUND"
    detail = "Organization not found."


# ── Validation & Business Logic ──────────────────────────────────


class ValidationError(LegalMindError):
    """Input data validation failed."""

    status_code = 422
    error_code = "VALIDATION_ERROR"
    detail = "Request validation failed."


class DuplicateError(LegalMindError):
    """Resource already exists."""

    status_code = 409
    error_code = "DUPLICATE_ERROR"
    detail = "Resource already exists."


class DuplicateEmailError(DuplicateError):
    """Email address already registered."""

    error_code = "DUPLICATE_EMAIL"
    detail = "An account with this email already exists."


class InvalidFileTypeError(ValidationError):
    """Uploaded file type is not allowed."""

    error_code = "INVALID_FILE_TYPE"
    detail = "File type is not supported. Allowed: PDF, DOCX, DOC, PNG, JPG."


class FileTooLargeError(ValidationError):
    """Uploaded file exceeds size limit."""

    error_code = "FILE_TOO_LARGE"
    detail = "File size exceeds the maximum allowed limit."


# ── Document Processing ──────────────────────────────────────────


class DocumentProcessingError(LegalMindError):
    """Failed to process a document."""

    status_code = 422
    error_code = "DOCUMENT_PROCESSING_ERROR"
    detail = "Failed to process the document."


class OCRError(DocumentProcessingError):
    """OCR processing failed."""

    error_code = "OCR_ERROR"
    detail = "Failed to perform OCR on the document."


class PasswordProtectedError(DocumentProcessingError):
    """Document is password protected."""

    error_code = "PASSWORD_PROTECTED"
    detail = "Document is password protected. Please upload an unprotected version."


class CorruptedFileError(DocumentProcessingError):
    """Document file is corrupted."""

    error_code = "CORRUPTED_FILE"
    detail = "The uploaded file appears to be corrupted."


# ── AI / ML Errors ───────────────────────────────────────────────


class ModelInferenceError(LegalMindError):
    """AI model inference failed."""

    status_code = 503
    error_code = "MODEL_INFERENCE_ERROR"
    detail = "AI model is temporarily unavailable. Please try again."


class EmbeddingError(ModelInferenceError):
    """Embedding generation failed."""

    error_code = "EMBEDDING_ERROR"
    detail = "Failed to generate embeddings."


# ── External Service Errors ──────────────────────────────────────


class ExternalServiceError(LegalMindError):
    """External service (Groq, HuggingFace, etc.) failed."""

    status_code = 502
    error_code = "EXTERNAL_SERVICE_ERROR"
    detail = "An external service is temporarily unavailable."


class RateLimitExceededError(LegalMindError):
    """Request rate limit exceeded."""

    status_code = 429
    error_code = "RATE_LIMIT_EXCEEDED"
    detail = "Too many requests. Please slow down."


# ── Compliance Errors ────────────────────────────────────────────


class ComplianceCheckError(LegalMindError):
    """Failed to run compliance check."""

    status_code = 500
    error_code = "COMPLIANCE_CHECK_ERROR"
    detail = "Failed to run compliance check."


# ── Billing Errors ───────────────────────────────────────────────


class SubscriptionRequiredError(LegalMindError):
    """Feature requires a paid subscription."""

    status_code = 402
    error_code = "SUBSCRIPTION_REQUIRED"
    detail = "This feature requires a paid subscription."


class QuotaExceededError(LegalMindError):
    """Usage quota exceeded for the current plan."""

    status_code = 429
    error_code = "QUOTA_EXCEEDED"
    detail = "You have exceeded your plan's usage limit."
