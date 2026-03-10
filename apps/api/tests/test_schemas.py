"""LegalMind India — Unit Tests for Pydantic Schemas."""

import pytest
from decimal import Decimal
from uuid import uuid4

from pydantic import ValidationError as PydanticValidationError

from app.schemas.auth import LoginRequest, SignupRequest
from app.schemas.common import PaginatedResponse, PaginationParams
from app.schemas.contract import ContractUploadRequest
from app.schemas.compliance import StampDutyRequest


class TestSignupSchema:
    def test_valid_signup(self):
        req = SignupRequest(
            email="test@example.com",
            password="SecurePass1",
            name="Test User",
            organization_name="Test Org",
        )
        assert req.email == "test@example.com"

    def test_weak_password_no_uppercase(self):
        with pytest.raises(PydanticValidationError):
            SignupRequest(
                email="test@example.com",
                password="weakpass1",
                name="Test",
                organization_name="Org",
            )

    def test_weak_password_no_digit(self):
        with pytest.raises(PydanticValidationError):
            SignupRequest(
                email="test@example.com",
                password="WeakPassword",
                name="Test",
                organization_name="Org",
            )

    def test_short_password(self):
        with pytest.raises(PydanticValidationError):
            SignupRequest(
                email="test@example.com",
                password="Sh1",
                name="Test",
                organization_name="Org",
            )

    def test_invalid_email(self):
        with pytest.raises(PydanticValidationError):
            SignupRequest(
                email="not-an-email",
                password="SecurePass1",
                name="Test",
                organization_name="Org",
            )


class TestLoginSchema:
    def test_valid_login(self):
        req = LoginRequest(email="test@example.com", password="anything")
        assert req.email == "test@example.com"


class TestContractUploadSchema:
    def test_valid_upload(self):
        req = ContractUploadRequest(
            title="Test Contract",
            contract_type="service_agreement",
        )
        assert req.jurisdiction == "India"
        assert req.language == "en"
        assert req.currency == "INR"

    def test_upload_with_value(self):
        req = ContractUploadRequest(
            title="Test",
            contract_type="nda",
            total_value=Decimal("1000000.50"),
            state="Maharashtra",
        )
        assert req.total_value == Decimal("1000000.50")

    def test_invalid_language(self):
        with pytest.raises(PydanticValidationError):
            ContractUploadRequest(
                title="Test",
                contract_type="nda",
                language="xx",
            )


class TestPagination:
    def test_pagination_params(self):
        params = PaginationParams(page=2, page_size=50)
        assert params.offset == 50

    def test_default_pagination(self):
        params = PaginationParams()
        assert params.page == 1
        assert params.page_size == 20
        assert params.offset == 0

    def test_paginated_response_create(self):
        resp = PaginatedResponse.create(
            items=["a", "b", "c"],
            total=10,
            page=1,
            page_size=3,
        )
        assert resp.total_pages == 4
        assert resp.total == 10
        assert len(resp.items) == 3


class TestStampDutySchema:
    def test_valid_request(self):
        req = StampDutyRequest(
            contract_type="service_agreement",
            state="Karnataka",
            contract_value=Decimal("5000000"),
        )
        assert req.state == "Karnataka"
