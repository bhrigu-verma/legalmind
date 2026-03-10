"""LegalMind India — Application-wide constants.

All magic strings and values live here.
"""

from enum import StrEnum

# ── File Upload ──────────────────────────────────────────────────

ALLOWED_CONTENT_TYPES = frozenset({
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",  # DOCX
    "application/msword",  # DOC
    "image/png",
    "image/jpeg",
    "image/tiff",
})

MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024  # 50 MB
MAX_FILES_PER_UPLOAD = 10


# ── User Roles ───────────────────────────────────────────────────


class UserRole(StrEnum):
    OWNER = "owner"
    ADMIN = "admin"
    REVIEWER = "reviewer"
    ANALYST = "analyst"
    VIEWER = "viewer"


ROLE_HIERARCHY: dict[UserRole, int] = {
    UserRole.OWNER: 50,
    UserRole.ADMIN: 40,
    UserRole.REVIEWER: 30,
    UserRole.ANALYST: 20,
    UserRole.VIEWER: 10,
}


# ── Contract Status ──────────────────────────────────────────────


class ContractStatus(StrEnum):
    UPLOADED = "uploaded"
    PROCESSING = "processing"
    PARSED = "parsed"
    ANALYZING = "analyzing"
    ANALYZED = "analyzed"
    COMPLIANCE_CHECKED = "compliance_checked"
    ERROR = "error"
    APPROVED = "approved"
    FLAGGED = "flagged"
    ARCHIVED = "archived"


# ── Contract Types ───────────────────────────────────────────────


class ContractType(StrEnum):
    VENDOR_AGREEMENT = "vendor_agreement"
    EMPLOYMENT = "employment"
    NDA = "nda"
    SAAS_AGREEMENT = "saas_agreement"
    RENTAL = "rental"
    FREELANCER = "freelancer"
    MSME_SUPPLY = "msme_supply"
    GOVERNMENT_TENDER = "government_tender"
    SHAREHOLDER = "shareholder"
    IP_ASSIGNMENT = "ip_assignment"
    SERVICE = "service"
    PARTNERSHIP = "partnership"
    FRANCHISE = "franchise"
    JOINT_VENTURE = "joint_venture"
    LOAN = "loan"
    OTHER = "other"


# ── Indian Clause Types (30+ categories) ────────────────────────


class ClauseType(StrEnum):
    # Standard (shared with global)
    INDEMNIFICATION = "indemnification"
    LIMITATION_OF_LIABILITY = "limitation_of_liability"
    TERMINATION = "termination"
    CONFIDENTIALITY = "confidentiality"
    INTELLECTUAL_PROPERTY = "intellectual_property"
    FORCE_MAJEURE = "force_majeure"
    WARRANTY = "warranty"
    DISPUTE_RESOLUTION = "dispute_resolution"
    NON_COMPETE = "non_compete"
    ASSIGNMENT = "assignment"
    GOVERNING_LAW = "governing_law"
    PAYMENT_TERMS = "payment_terms"
    REPRESENTATIONS = "representations"
    INSURANCE = "insurance"
    AUDIT_RIGHTS = "audit_rights"
    SLA = "sla"
    ENTIRE_AGREEMENT = "entire_agreement"

    # India-Specific
    STAMP_DUTY = "stamp_duty"
    GST_CLAUSE = "gst_clause"
    TDS_CLAUSE = "tds_clause"
    DPDPA_COMPLIANCE = "dpdpa_compliance"
    ARBITRATION_INDIAN = "arbitration_indian"
    FEMA_COMPLIANCE = "fema_compliance"
    ANTI_CORRUPTION_PMLA = "anti_corruption_pmla"
    LABOUR_CODE_COMPLIANCE = "labour_code_compliance"
    RERA_COMPLIANCE = "rera_compliance"
    SEBI_COMPLIANCE = "sebi_compliance"
    RELATED_PARTY_TRANSACTION = "related_party_transaction"
    CSR_OBLIGATION = "csr_obligation"
    DIGITAL_SIGNATURE = "digital_signature"
    AADHAAR_KYC = "aadhaar_kyc"
    JURISDICTION_INDIAN = "jurisdiction_indian"

    # Misc
    PREAMBLE = "preamble"
    DEFINITIONS = "definitions"
    OTHER = "other"


# ── Risk Levels ──────────────────────────────────────────────────


class RiskLevel(StrEnum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


# ── Compliance Status ────────────────────────────────────────────


class ComplianceStatus(StrEnum):
    COMPLIANT = "compliant"
    NON_COMPLIANT = "non_compliant"
    PARTIAL = "partial"
    NOT_APPLICABLE = "not_applicable"
    NEEDS_REVIEW = "needs_review"


# ── Indian Regulations ──────────────────────────────────────────


class IndianRegulation(StrEnum):
    DPDPA_2023 = "DPDPA_2023"
    IT_ACT_2000 = "IT_ACT_2000"
    COMPANIES_ACT_2013 = "COMPANIES_ACT_2013"
    INDIAN_CONTRACT_ACT_1872 = "INDIAN_CONTRACT_ACT_1872"
    GST_ACT = "GST_ACT"
    LABOUR_CODES_2020 = "LABOUR_CODES_2020"
    SEBI_REGULATIONS = "SEBI_REGULATIONS"
    FEMA = "FEMA"
    ARBITRATION_ACT_1996 = "ARBITRATION_ACT_1996"
    STAMP_ACT = "STAMP_ACT"


# ── NER Entity Types ────────────────────────────────────────────


class EntityType(StrEnum):
    PARTY = "PARTY"
    DATE = "DATE"
    DURATION = "DURATION"
    MONETARY_VALUE_INR = "MONETARY_VALUE_INR"
    MONETARY_VALUE_OTHER = "MONETARY_VALUE_OTHER"
    OBLIGATION = "OBLIGATION"
    PROHIBITION = "PROHIBITION"
    CONDITION = "CONDITION"
    CROSS_REFERENCE = "CROSS_REFERENCE"
    JURISDICTION = "JURISDICTION"
    DEFINED_TERM = "DEFINED_TERM"
    REGULATORY_REFERENCE = "REGULATORY_REFERENCE"
    GSTIN = "GSTIN"
    PAN = "PAN"
    CIN = "CIN"
    AADHAAR = "AADHAAR"
    INDIAN_ACT_REFERENCE = "INDIAN_ACT_REFERENCE"


# ── Subscription Tiers ──────────────────────────────────────────


class SubscriptionTier(StrEnum):
    STARTER = "starter"       # Free
    PROFESSIONAL = "professional"  # ₹1,999/mo
    BUSINESS = "business"     # ₹9,999/mo
    ENTERPRISE = "enterprise"  # ₹2,00,000+/mo


# ── Supported Languages ─────────────────────────────────────────


class Language(StrEnum):
    ENGLISH = "en"
    HINDI = "hi"
    MARATHI = "mr"
    TAMIL = "ta"
    TELUGU = "te"
    BENGALI = "bn"
    GUJARATI = "gu"
    KANNADA = "kn"


# ── Indian States (for stamp duty) ──────────────────────────────

INDIAN_STATES = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
    "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand",
    "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
    "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
    "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
    "Uttar Pradesh", "Uttarakhand", "West Bengal",
    "Delhi", "Chandigarh", "Puducherry", "Jammu and Kashmir", "Ladakh",
]

# ── Pagination ───────────────────────────────────────────────────

DEFAULT_PAGE_SIZE = 20
MAX_PAGE_SIZE = 100
