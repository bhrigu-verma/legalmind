"""LegalMind India — Unit Tests for Core Modules."""

import pytest
from uuid import uuid4

from app.core.security import (
    create_access_token,
    create_refresh_token,
    hash_password,
    verify_access_token,
    verify_password,
    verify_refresh_token,
)
from app.core.constants import (
    ClauseType,
    ContractStatus,
    ContractType,
    RiskLevel,
    UserRole,
    ROLE_HIERARCHY,
)
from app.core.exceptions import (
    AuthenticationError,
    ContractNotFoundError,
    LegalMindError,
    QuotaExceededError,
    ValidationError,
)


class TestPasswordHashing:
    def test_hash_and_verify(self):
        password = "SecurePass123"
        hashed = hash_password(password)
        assert hashed != password
        assert verify_password(password, hashed) is True

    def test_wrong_password(self):
        hashed = hash_password("CorrectPassword")
        assert verify_password("WrongPassword", hashed) is False

    def test_different_hashes(self):
        h1 = hash_password("SamePassword")
        h2 = hash_password("SamePassword")
        # Argon2 generates different salts
        assert h1 != h2


class TestJWT:
    def test_create_and_verify_access_token(self):
        user_id = str(uuid4())
        org_id = str(uuid4())
        token = create_access_token(user_id=user_id, org_id=org_id, role="admin")
        payload = verify_access_token(token)
        assert payload is not None
        assert payload["sub"] == user_id
        assert payload["org_id"] == org_id
        assert payload["role"] == "admin"
        assert payload["type"] == "access"

    def test_create_and_verify_refresh_token(self):
        user_id = str(uuid4())
        token = create_refresh_token(user_id=user_id)
        payload = verify_refresh_token(token)
        assert payload is not None
        assert payload["sub"] == user_id
        assert payload["type"] == "refresh"

    def test_invalid_token(self):
        payload = verify_access_token("invalid.token.here")
        assert payload is None

    def test_refresh_token_not_valid_as_access(self):
        token = create_refresh_token(user_id=str(uuid4()))
        payload = verify_access_token(token)
        assert payload is None  # type mismatch


class TestConstants:
    def test_user_roles_hierarchy(self):
        assert ROLE_HIERARCHY[UserRole.OWNER] > ROLE_HIERARCHY[UserRole.VIEWER]
        assert ROLE_HIERARCHY[UserRole.ADMIN] > ROLE_HIERARCHY[UserRole.ANALYST]

    def test_clause_types_comprehensive(self):
        # Ensure India-specific clause types exist
        assert ClauseType.STAMP_DUTY in ClauseType.__members__.values()
        assert ClauseType.GST_TAX in ClauseType.__members__.values()
        assert ClauseType.ARBITRATION_INDIA in ClauseType.__members__.values()
        assert ClauseType.DPDPA_COMPLIANCE in ClauseType.__members__.values()

    def test_contract_statuses(self):
        assert ContractStatus.UPLOADED.value == "uploaded"
        assert ContractStatus.ANALYZED.value == "analyzed"

    def test_risk_levels(self):
        assert len(RiskLevel) == 4


class TestExceptions:
    def test_base_exception(self):
        exc = LegalMindError(status_code=500, error_code="test", detail="Test error")
        assert exc.status_code == 500
        assert exc.detail == "Test error"

    def test_contract_not_found(self):
        exc = ContractNotFoundError()
        assert exc.status_code == 404
        assert "contract" in exc.detail.lower() or "Contract" in exc.detail

    def test_authentication_error(self):
        exc = AuthenticationError(detail="Bad credentials")
        assert exc.status_code == 401

    def test_quota_exceeded(self):
        exc = QuotaExceededError(detail="Limit reached")
        assert exc.status_code == 429

    def test_validation_error(self):
        exc = ValidationError(detail="Bad input")
        assert exc.status_code == 422
