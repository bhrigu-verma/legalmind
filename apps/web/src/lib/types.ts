/**
 * LegalMind India — TypeScript Type Definitions
 *
 * Centralized type definitions for all API responses, models,
 * and shared interfaces used across the application.
 */

// ── User & Auth ──────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  name: string;
  role: "owner" | "admin" | "reviewer" | "analyst" | "viewer";
  preferred_language: string;
  avatar_url: string | null;
  is_email_verified: boolean;
  organization_id: string;
  organization_name: string;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  email: string;
  password: string;
  name: string;
  organization_name: string;
}

// ── Contracts ────────────────────────────────────────────

export type ContractStatus =
  | "uploaded"
  | "processing"
  | "analyzed"
  | "compliance_checked"
  | "approved"
  | "rejected"
  | "expired";

export interface Contract {
  id: string;
  title: string;
  contract_type: string;
  status: ContractStatus;
  jurisdiction: string;
  state: string | null;
  language: string;
  governing_law: string;
  total_value: number | null;
  overall_risk_score: number | null;
  effective_date: string | null;
  expiry_date: string | null;
  current_version: number;
  stamp_duty_applicable: boolean;
  stamp_duty_amount: number | null;
  file_url: string | null;
  file_size: number | null;
  file_type: string | null;
  organization_id: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ContractVersion {
  id: string;
  contract_id: string;
  version_number: number;
  file_url: string;
  change_summary: string | null;
  created_by: string;
  created_at: string;
}

// ── Analysis ─────────────────────────────────────────────

export type RiskLevel = "critical" | "high" | "medium" | "low";

export interface Clause {
  id: string;
  contract_id: string;
  clause_type: string;
  text: string;
  section_number: string | null;
  risk_level: RiskLevel | null;
  risk_score: number | null;
  risk_explanation: string | null;
  suggestions: string[] | null;
  is_standard: boolean;
}

export interface RiskReport {
  contract_id: string;
  overall_risk_score: number;
  total_clauses: number;
  critical_risks: number;
  high_risks: number;
  medium_risks: number;
  low_risks: number;
  clauses: Clause[];
}

export interface AIQueryResponse {
  answer: string;
  sources: { clause_type?: string; text?: string; contract_id?: string }[];
  language: string;
}

// ── Compliance ───────────────────────────────────────────

export type ComplianceStatus = "compliant" | "non_compliant" | "partial" | "not_checked";

export interface ComplianceCheck {
  id: string;
  contract_id: string;
  regulation: string;
  status: ComplianceStatus;
  findings: ComplianceFinding[];
  checked_at: string;
}

export interface ComplianceFinding {
  clause_id: string | null;
  regulation_section: string;
  status: ComplianceStatus;
  description: string;
  recommendation: string;
  severity: RiskLevel;
}

export interface StampDutyResult {
  state: string;
  contract_type: string;
  contract_value: number;
  duty_percentage: number;
  calculated_duty: number;
  source_reference: string;
}

// ── Templates ────────────────────────────────────────────

export interface ContractTemplate {
  id: string;
  name: string;
  description: string | null;
  category: string;
  jurisdiction: string;
  state: string | null;
  language: string;
  applicable_regulations: string[];
  is_public: boolean;
  content: string | null;
  created_at: string;
}

// ── Billing ──────────────────────────────────────────────

export type PlanTier = "starter" | "professional" | "business" | "enterprise";

export interface Plan {
  tier: PlanTier;
  name: string;
  price_inr: number;
  contracts_limit: number;
  features: string[];
  ai_queries_limit: number;
  compliance_checks: boolean;
  priority_support: boolean;
}

export interface Subscription {
  tier: PlanTier;
  status: "active" | "trial" | "expired" | "cancelled";
  contracts_used: number;
  contracts_limit: number;
  ai_queries_used: number;
  ai_queries_limit: number;
  current_period_start: string;
  current_period_end: string;
}

// ── Admin ────────────────────────────────────────────────

export interface AuditLog {
  id: string;
  user_id: string;
  user_name: string;
  action: string;
  resource_type: string;
  resource_id: string | null;
  details: Record<string, unknown>;
  ip_address: string;
  created_at: string;
}

// ── Common ───────────────────────────────────────────────

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface MessageResponse {
  message: string;
}

export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

// ── Activity ─────────────────────────────────────────────

export interface Activity {
  id: string;
  type: "upload" | "analyze" | "compliance" | "comment" | "approve" | "delete";
  title: string;
  description: string;
  user_name: string;
  timestamp: string;
  contract_id?: string;
}

// ── Notifications ────────────────────────────────────────

export interface Notification {
  id: string;
  type: "info" | "warning" | "success" | "error";
  title: string;
  message: string;
  read: boolean;
  action_url?: string;
  created_at: string;
}
