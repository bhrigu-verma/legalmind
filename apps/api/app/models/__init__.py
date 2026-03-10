"""LegalMind India — SQLAlchemy Models Package.

Import all models here so Alembic can discover them for auto-generation.
"""

from app.models.base import Base, BaseModel
from app.models.organization import Organization
from app.models.user import User
from app.models.contract import Contract, ContractVersion
from app.models.clause import Clause
from app.models.compliance import ComplianceCheck
from app.models.template import ContractTemplate
from app.models.consent import ConsentRecord
from app.models.stamp_duty import StampDutyRule
from app.models.audit_log import AuditLog

__all__ = [
    "Base",
    "BaseModel",
    "Organization",
    "User",
    "Contract",
    "ContractVersion",
    "Clause",
    "ComplianceCheck",
    "ContractTemplate",
    "ConsentRecord",
    "StampDutyRule",
    "AuditLog",
]
