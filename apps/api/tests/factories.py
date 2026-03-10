"""LegalMind India — Test Factories.

Factory-boy factories for generating test data.
"""

import factory
from datetime import datetime, timezone
from uuid import uuid4

from app.core.constants import (
    ContractStatus,
    ContractType,
    SubscriptionTier,
    UserRole,
)
from app.core.security import hash_password


class OrganizationFactory(factory.Factory):
    class Meta:
        model = dict

    id = factory.LazyFunction(uuid4)
    name = factory.Sequence(lambda n: f"Test Org {n}")
    slug = factory.Sequence(lambda n: f"test-org-{n}")
    subscription_tier = SubscriptionTier.STARTER
    subscription_status = "active"
    data_residency = "india"


class UserFactory(factory.Factory):
    class Meta:
        model = dict

    id = factory.LazyFunction(uuid4)
    email = factory.Sequence(lambda n: f"user{n}@legalmind.test")
    name = factory.Sequence(lambda n: f"Test User {n}")
    password_hash = factory.LazyFunction(lambda: hash_password("TestPass123"))
    role = UserRole.ANALYST
    organization_id = factory.LazyFunction(uuid4)
    preferred_language = "en"
    is_email_verified = True
    is_active = True


class ContractFactory(factory.Factory):
    class Meta:
        model = dict

    id = factory.LazyFunction(uuid4)
    title = factory.Sequence(lambda n: f"Test Contract {n}")
    contract_type = ContractType.SERVICE_AGREEMENT
    jurisdiction = "India"
    governing_law = "Indian Contract Act, 1872"
    state = "Maharashtra"
    language = "en"
    status = ContractStatus.UPLOADED
    organization_id = factory.LazyFunction(uuid4)
    uploaded_by = factory.LazyFunction(uuid4)
    current_version = 1
    currency = "INR"
