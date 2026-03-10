import axios from "axios";
import Cookies from "js-cookie";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001/api/v1";

export const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 30000,
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = Cookies.get("access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 → redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      Cookies.remove("access_token");
      Cookies.remove("refresh_token");
      if (typeof window !== "undefined" && !window.location.pathname.startsWith("/auth")) {
        window.location.href = "/auth/login";
      }
    }
    return Promise.reject(error);
  }
);

// ── Auth API ─────────────────────────────────────────────
export const authApi = {
  signup: (data: { email: string; password: string; name: string; organization_name: string }) =>
    api.post("/auth/signup", data),
  login: (data: { email: string; password: string }) =>
    api.post("/auth/login", data),
  refresh: (refresh_token: string) =>
    api.post("/auth/refresh", { refresh_token }),
  getProfile: () => api.get("/auth/me"),
  updateProfile: (data: { name?: string; preferred_language?: string }) =>
    api.patch("/auth/me", data),
};

// ── Contracts API ────────────────────────────────────────
export const contractsApi = {
  list: (params?: { page?: number; status?: string; search?: string }) =>
    api.get("/contracts/", { params }),
  get: (id: string) => api.get(`/contracts/${id}`),
  upload: (formData: FormData) =>
    api.post("/contracts/", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 120000,
    }),
  update: (id: string, data: Record<string, unknown>) =>
    api.patch(`/contracts/${id}`, data),
  delete: (id: string) => api.delete(`/contracts/${id}`),
  versions: (id: string) => api.get(`/contracts/${id}/versions`),
};

// ── Analysis API ─────────────────────────────────────────
export const analysisApi = {
  analyze: (contractId: string) =>
    api.post(`/analysis/${contractId}/analyze`),
  riskReport: (contractId: string) =>
    api.get(`/analysis/${contractId}/risk`),
  summarize: (data: { contract_id: string; language?: string }) =>
    api.post("/analysis/summarize", data),
  redline: (data: { contract_id: string; clause_ids?: string[] }) =>
    api.post("/analysis/redline", data),
  query: (data: { question: string; contract_ids?: string[]; language?: string }) =>
    api.post("/analysis/query", data),
};

// ── Compliance API ───────────────────────────────────────
export const complianceApi = {
  check: (contractId: string, regulations?: string[]) =>
    api.post(`/compliance/${contractId}/check`, null, {
      params: { regulations },
    }),
  report: (contractId: string) =>
    api.get(`/compliance/${contractId}/report`),
  stampDuty: (data: { contract_type: string; state: string; contract_value: number }) =>
    api.post("/compliance/stamp-duty", data),
};

// ── Templates API ────────────────────────────────────────
export const templatesApi = {
  list: (params?: { page?: number; category?: string }) =>
    api.get("/templates/", { params }),
  get: (id: string) => api.get(`/templates/${id}`),
  create: (data: Record<string, unknown>) => api.post("/templates/", data),
  delete: (id: string) => api.delete(`/templates/${id}`),
};

// ── Billing API ──────────────────────────────────────────
export const billingApi = {
  plans: () => api.get("/billing/plans"),
  subscription: () => api.get("/billing/subscription"),
  checkout: (data: { plan_tier: string; billing_period?: string }) =>
    api.post("/billing/checkout", data),
};

// ── Admin API ────────────────────────────────────────────
export const adminApi = {
  listUsers: (params?: { page?: number }) =>
    api.get("/admin/users", { params }),
  updateRole: (userId: string, role: string) =>
    api.patch(`/admin/users/${userId}/role`, null, { params: { role } }),
  deactivateUser: (userId: string) =>
    api.delete(`/admin/users/${userId}`),
};
