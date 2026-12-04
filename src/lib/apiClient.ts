"use client";

import { useSyncExternalStore } from "react";

export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1").replace(/\/$/, "");
export const API_ORIGIN = API_BASE_URL.replace(/\/api\/v1$/, "");

export type AuthUser = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role?: { _id: string; name: string; label?: string; permissions?: string[] } | string;
  branch?: { _id: string; name?: string; code?: string } | string | null;
};

export type AuthSession = {
  accessToken: string;
  user: AuthUser;
};

const STORAGE_KEY = "dashboard.backend.auth";
const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedSession: AuthSession | null = null;

function notify() {
  cachedRaw = undefined;
  listeners.forEach((l) => l());
}

export function getAuthSession(): AuthSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedSession;
    cachedRaw = raw;
    cachedSession = raw ? (JSON.parse(raw) as AuthSession) : null;
    return cachedSession;
  } catch {
    return null;
  }
}

export function setAuthSession(session: AuthSession | null) {
  if (typeof window === "undefined") return;
  try {
    if (session) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {}
  notify();
}

export function useAuthSession(): AuthSession | null {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      if (typeof window !== "undefined") window.addEventListener("storage", cb);
      return () => {
        listeners.delete(cb);
        if (typeof window !== "undefined") window.removeEventListener("storage", cb);
      };
    },
    getAuthSession,
    () => null,
  );
}

export function resolveMediaUrl(url?: string | null): string {
  if (!url) return "";
  if (url.startsWith("/uploads/")) return `${API_ORIGIN}${url}`;
  return url;
}

export class ApiClientError extends Error {
  status: number;
  code?: string;
  constructor(status: number, message: string, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

let refreshPromise: Promise<string | null> | null = null;

async function tryRefreshToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) {
        setAuthSession(null);
        return null;
      }
      const body = (await res.json()) as { accessToken?: string; user?: AuthUser };
      if (!body.accessToken) {
        setAuthSession(null);
        return null;
      }
      const prev = getAuthSession();
      const nextUser = body.user ?? prev?.user;
      if (nextUser) setAuthSession({ accessToken: body.accessToken, user: nextUser });
      return body.accessToken;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  formData?: FormData;
  auth?: boolean;
};

export async function apiRequest<T = Record<string, unknown>>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, formData, auth = true } = opts;
  const session = getAuthSession();

  const buildHeaders = (token?: string): Record<string, string> => {
    const headers: Record<string, string> = {};
    if (!formData && body !== undefined) headers["Content-Type"] = "application/json";
    if (auth && token) headers.Authorization = `Bearer ${token}`;
    return headers;
  };

  const execute = (token?: string) =>
    fetch(`${API_BASE_URL}${path}`, {
      method,
      credentials: "include",
      headers: buildHeaders(token),
      body: formData ?? (body !== undefined ? JSON.stringify(body) : undefined),
      cache: "no-store",
    });

  let res = await execute(session?.accessToken);
  if (res.status === 401 && auth && session?.accessToken) {
    const renewed = await tryRefreshToken();
    if (renewed) res = await execute(renewed);
  }

  if (res.status === 204) return {} as T;

  const json = (await res.json().catch(() => ({}))) as {
    message?: string;
    error?: { message?: string; code?: string };
  } & T;

  if (!res.ok) {
    throw new ApiClientError(
      res.status,
      json.error?.message || json.message || `Request failed (${res.status})`,
      json.error?.code,
    );
  }
  return json;
}

export const isAuthenticated = () => Boolean(getAuthSession()?.accessToken);

// ── Typed Resource Helpers ──────────────────────────────────────────────────

export const authApi = {
  async login(email: string, password: string) {
    const res = await apiRequest<{ accessToken: string; user: AuthUser; message?: string }>("/auth/login", {
      method: "POST",
      body: { email, password },
      auth: false,
    });
    setAuthSession({ accessToken: res.accessToken, user: res.user });
    return res;
  },
  async register(name: string, email: string, password: string, phone?: string) {
    const res = await apiRequest<{ accessToken: string; user: AuthUser }>("/auth/register", {
      method: "POST",
      body: { name, email, password, ...(phone ? { phone } : {}) },
      auth: false,
    });
    setAuthSession({ accessToken: res.accessToken, user: res.user });
    return res;
  },
  async logout() {
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } catch {}
    setAuthSession(null);
  },
  me: () => apiRequest<AuthUser & { user?: AuthUser; data?: AuthUser }>("/auth/me"),
  updateProfile: (data: { name?: string; phone?: string }) =>
    apiRequest<AuthUser & { user?: AuthUser; data?: AuthUser }>("/auth/me", { method: "PATCH", body: data }),
  changePassword: (currentPassword: string, newPassword: string) =>
    apiRequest("/auth/change-password", { method: "POST", body: { currentPassword, newPassword } }),
  updatePassword: (email: string, currentPassword: string, newPassword: string) =>
    apiRequest<{ message?: string }>("/auth/update-password", {
      method: "POST",
      body: { email, currentPassword, newPassword },
      auth: false,
    }),
};

export const usersApi = {
  list: (query = "") => apiRequest<{ items: Record<string, unknown>[]; total: number }>(`/users${query}`),
  create: (body: Record<string, unknown>) => apiRequest<Record<string, unknown>>("/users", { method: "POST", body }),
  update: (id: string, body: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>(`/users/${id}`, { method: "PATCH", body }),
  remove: (id: string) => apiRequest(`/users/${id}`, { method: "DELETE" }),
};

export const rolesApi = {
  list: () => apiRequest<{ roles?: Record<string, unknown>[]; items?: Record<string, unknown>[]; data?: Record<string, unknown>[] }>("/roles"),
  permissions: () => apiRequest<{ permissions?: string[]; data?: string[] }>("/permissions"),
  create: (body: { name: string; label: string; permissions: string[] }) =>
    apiRequest<Record<string, unknown>>("/roles", { method: "POST", body }),
  update: (id: string, body: { label?: string; permissions?: string[] }) =>
    apiRequest<Record<string, unknown>>(`/roles/${id}`, { method: "PATCH", body }),
  remove: (id: string) => apiRequest(`/roles/${id}`, { method: "DELETE" }),
};

export const branchesApi = {
  list: () => apiRequest<{ items?: Record<string, unknown>[]; data?: Record<string, unknown>[] }>("/branches"),
  create: (body: { name: string; code: string; address?: string; phone?: string }) =>
    apiRequest<Record<string, unknown>>("/branches", { method: "POST", body }),
  update: (id: string, body: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>(`/branches/${id}`, { method: "PATCH", body }),
};

export const categoriesApi = {
  list: () => apiRequest<{ items?: Record<string, unknown>[]; data?: Record<string, unknown>[] }>("/categories", { auth: false }),
  create: (body: { name: string; slug: string; description?: string; isActive?: boolean }) =>
    apiRequest<Record<string, unknown>>("/categories", { method: "POST", body }),
  update: (id: string, body: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>(`/categories/${id}`, { method: "PATCH", body }),
  remove: (id: string) => apiRequest(`/categories/${id}`, { method: "DELETE" }),
};

export const productsApi = {
  list: (query = "") => apiRequest<{ items: Record<string, unknown>[]; total: number }>(`/products${query}`, { auth: false }),
  lookup: (code: string) => apiRequest<Record<string, unknown>>(`/products/lookup/${encodeURIComponent(code)}`),
  create: (body: Record<string, unknown>) => apiRequest<Record<string, unknown>>("/products", { method: "POST", body }),
  update: (id: string, body: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>(`/products/${id}`, { method: "PATCH", body }),
  remove: (id: string) => apiRequest(`/products/${id}`, { method: "DELETE" }),
};

export const metalRatesApi = {
  caratRates: () => apiRequest<Record<string, unknown>>("/metal-rates/carat-rates", { auth: false }),
  setCaratRates: (body: { gold24kPer10g: number; gold18kPer10g: number; gold14kPer10g: number; city?: string }) =>
    apiRequest<Record<string, unknown>>("/metal-rates/carat-rates", { method: "POST", body }),
  history: () => apiRequest<{ items: Record<string, unknown>[] }>("/metal-rates/history"),
};

export const bannersApi = {
  listAll: () => apiRequest<{ items?: Record<string, unknown>[]; slides?: Record<string, unknown>[] }>("/banners/all"),
  listPublic: () => apiRequest<{ items?: Record<string, unknown>[]; slides?: Record<string, unknown>[] }>("/banners", { auth: false }),
  create: (body: Record<string, unknown>) => apiRequest<Record<string, unknown>>("/banners", { method: "POST", body }),
  update: (id: string, body: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>(`/banners/${id}`, { method: "PATCH", body }),
  reorder: (ids: string[]) => apiRequest("/banners/reorder", { method: "PUT", body: { ids } }),
  remove: (id: string) => apiRequest(`/banners/${id}`, { method: "DELETE" }),
};

export const uploadsApi = {
  list: (folder?: string) =>
    apiRequest<{ items: { url: string; filename: string; folder: string }[] }>(`/uploads${folder ? `?folder=${folder}` : ""}`),
  uploadFile: (file: File, folder: "banners" | "products" | "general" = "general") => {
    const formData = new FormData();
    formData.append("folder", folder);
    formData.append("file", file);
    return apiRequest<{ url: string; filename: string; folder: string }>("/uploads", { method: "POST", formData });
  },
  remove: (folder: string, filename: string) => apiRequest(`/uploads/${folder}/${filename}`, { method: "DELETE" }),
};

export const inventoryApi = {
  listWarehouses: () => apiRequest<{ items?: Record<string, unknown>[]; data?: Record<string, unknown>[] }>("/warehouses"),
  listStock: (query = "") => apiRequest<{ items: Record<string, unknown>[]; total: number }>(`/inventory/stock${query}`),
  listMovements: (query = "") => apiRequest<{ items: Record<string, unknown>[]; total: number }>(`/inventory/movements${query}`),
  stockIn: (body: Record<string, unknown>) => apiRequest("/inventory/stock-in", { method: "POST", body }),
  stockOut: (body: Record<string, unknown>) => apiRequest("/inventory/stock-out", { method: "POST", body }),
  adjust: (body: Record<string, unknown>) => apiRequest("/inventory/adjustments", { method: "POST", body }),
  transfer: (body: Record<string, unknown>) => apiRequest("/inventory/transfers", { method: "POST", body }),
  listRequests: () => apiRequest<{ items: Record<string, unknown>[] }>("/inventory/requests"),
  createRequest: (body: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>("/inventory/requests", { method: "POST", body }),
  updateRequestStatus: (id: string, status: string) =>
    apiRequest<Record<string, unknown>>(`/inventory/requests/${id}/status`, { method: "PATCH", body: { status } }),
  listAudits: () => apiRequest<{ items: Record<string, unknown>[] }>("/inventory/audits"),
  createAudit: (body: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>("/inventory/audits", { method: "POST", body }),
  listDamaged: () => apiRequest<{ items: Record<string, unknown>[] }>("/inventory/damaged"),
  createDamaged: (body: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>("/inventory/damaged", { method: "POST", body }),
  updateDamaged: (id: string, body: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>(`/inventory/damaged/${id}`, { method: "PATCH", body }),
};

export const ordersApi = {
  list: (query = "") => apiRequest<{ items: Record<string, unknown>[]; total: number }>(`/orders${query}`),
  create: (body: Record<string, unknown>) => apiRequest<Record<string, unknown>>("/orders", { method: "POST", body }),
  updateStatus: (id: string, status: string) =>
    apiRequest<Record<string, unknown>>(`/orders/${id}/status`, { method: "PATCH", body: { status } }),
};

export const procurementApi = {
  listSuppliers: () => apiRequest<{ items: Record<string, unknown>[] }>("/suppliers"),
  createSupplier: (body: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>("/suppliers", { method: "POST", body }),
  listPurchases: (query = "") => apiRequest<{ items: Record<string, unknown>[] }>(`/purchases${query}`),
  createPurchase: (body: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>("/purchases", { method: "POST", body }),
  updatePurchaseStatus: (id: string, status: string) =>
    apiRequest<Record<string, unknown>>(`/purchases/${id}/status`, { method: "PATCH", body: { status } }),
};

export const workshopApi = {
  listRepairs: () => apiRequest<{ items: Record<string, unknown>[] }>("/repairs"),
  createRepair: (body: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>("/repairs", { method: "POST", body }),
  updateRepairStatus: (id: string, status: string) =>
    apiRequest<Record<string, unknown>>(`/repairs/${id}/status`, { method: "PATCH", body: { status } }),
  listExchanges: () => apiRequest<{ items: Record<string, unknown>[] }>("/exchanges"),
  createExchange: (body: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>("/exchanges", { method: "POST", body }),
  updateExchangeStatus: (id: string, status: string) =>
    apiRequest<Record<string, unknown>>(`/exchanges/${id}/status`, { method: "PATCH", body: { status } }),
  listCustomRequests: () => apiRequest<{ items: Record<string, unknown>[] }>("/custom-requests"),
  createCustomRequest: (body: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>("/custom-requests", { method: "POST", body }),
  updateCustomRequestStatus: (id: string, body: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>(`/custom-requests/${id}/status`, { method: "PATCH", body }),
};

export const financeApi = {
  listExpenses: (query = "") => apiRequest<{ items: Record<string, unknown>[] }>(`/expenses${query}`),
  createExpense: (body: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>("/expenses", { method: "POST", body }),
  updateExpenseStatus: (id: string, status: string) =>
    apiRequest<Record<string, unknown>>(`/expenses/${id}/status`, { method: "PATCH", body: { status } }),
  listCashBook: () =>
    apiRequest<{ items: Record<string, unknown>[]; summary?: { cashIn: number; cashOut: number; closingBalance: number } }>(
      "/cash-book",
    ),
  createCashBookEntry: (body: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>("/cash-book", { method: "POST", body }),
  listBankAccounts: () => apiRequest<{ items: Record<string, unknown>[]; combinedBalance: number }>("/bank-accounts"),
  createBankAccount: (body: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>("/bank-accounts", { method: "POST", body }),
  listTransactions: () =>
    apiRequest<{
      items: Record<string, unknown>[];
      summary?: { totalInflow: number; totalOutflow: number; netCashflow: number };
    }>("/finance/transactions"),
  getPnl: () => apiRequest<Record<string, number>>("/finance/pnl"),
  getOutstanding: () => apiRequest<Record<string, unknown>>("/finance/outstanding"),
  getGstReport: () => apiRequest<Record<string, unknown>>("/finance/gst-report"),
};

export const customerApi = {
  listAddresses: () => apiRequest<{ items: Record<string, unknown>[] }>("/addresses"),
  createAddress: (body: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>("/addresses", { method: "POST", body }),
  deleteAddress: (id: string) => apiRequest(`/addresses/${id}`, { method: "DELETE" }),
  getWishlist: () => apiRequest<{ items: Record<string, unknown>[] }>("/wishlist"),
  addToWishlist: (productId: string, name?: string) =>
    apiRequest<{ items: Record<string, unknown>[] }>(`/wishlist/${encodeURIComponent(productId)}`, {
      method: "POST",
      body: { name },
    }),
  removeFromWishlist: (productId: string) =>
    apiRequest<{ items: Record<string, unknown>[] }>(`/wishlist/${encodeURIComponent(productId)}`, { method: "DELETE" }),
  listGoldSchemes: () => apiRequest<{ items: Record<string, unknown>[] }>("/gold-schemes"),
  createGoldScheme: (body: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>("/gold-schemes", { method: "POST", body }),
  payInstallment: (id: string, body: { amount?: number; monthLabel?: string } = {}) =>
    apiRequest<Record<string, unknown>>(`/gold-schemes/${id}/installments`, { method: "POST", body }),
  listTickets: () => apiRequest<{ items: Record<string, unknown>[] }>("/support-tickets"),
  createTicket: (body: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>("/support-tickets", { method: "POST", body }),
  updateTicket: (id: string, body: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>(`/support-tickets/${id}`, { method: "PATCH", body }),
};

export const analyticsApi = {
  overview: () => apiRequest<Record<string, unknown>>("/analytics/overview"),
  customers: () => apiRequest<{ items: Record<string, unknown>[] }>("/analytics/customers"),
  salesReport: () => apiRequest<Record<string, unknown>>("/analytics/sales-report"),
};

export const notificationsApi = {
  list: () => apiRequest<{ items: Record<string, unknown>[]; unreadCount?: number }>("/notifications"),
  markAllRead: () => apiRequest("/notifications/read-all", { method: "PATCH" }),
  setRead: (id: string, read: boolean) =>
    apiRequest(`/notifications/${id}/read`, { method: "PATCH", body: { read } }),
};

export const settingsApi = {
  get: () => apiRequest<Record<string, unknown>>("/settings", { auth: false }),
  update: (body: Record<string, unknown>) => apiRequest<Record<string, unknown>>("/settings", { method: "PATCH", body }),
};

export const auditApi = {
  list: () => apiRequest<{ items: Record<string, unknown>[] }>("/audit-logs"),
};
