/**
 * Typed HTTP client for the Mango Market Python FastAPI backend.
 * Reads base URL from NEXT_PUBLIC_API_URL (never hardcodes secrets).
 */

const TOKEN_KEY = "mm_access_token";
const REFRESH_KEY = "mm_refresh_token";

export function getApiBaseUrl(): string | null {
  const url = process.env.NEXT_PUBLIC_API_URL?.trim();
  return url ? url.replace(/\/$/, "") : null;
}

export function isApiConfigured(): boolean {
  return Boolean(getApiBaseUrl());
}

export function getStoredAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setStoredTokens(accessToken: string, refreshToken: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, accessToken);
  window.localStorage.setItem(REFRESH_KEY, refreshToken);
}

export function clearStoredTokens(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(REFRESH_KEY);
}

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code = "API_ERROR") {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function tryRefreshToken(baseUrl: string): Promise<string | null> {
  if (typeof window === "undefined") return null;
  const refreshToken = window.localStorage.getItem(REFRESH_KEY);
  if (!refreshToken) return null;

  const res = await fetch(`${baseUrl}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });
  if (!res.ok) {
    clearStoredTokens();
    return null;
  }
  const data = (await res.json()) as { access_token: string; refresh_token: string };
  setStoredTokens(data.access_token, data.refresh_token);
  return data.access_token;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  retry = true
): Promise<T> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    throw new ApiError("Backend API URL is not configured (NEXT_PUBLIC_API_URL).", 0, "NOT_CONFIGURED");
  }

  const token = getStoredAccessToken();
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 401 && retry && typeof window !== "undefined") {
    const newToken = await tryRefreshToken(baseUrl);
    if (newToken) {
      return apiRequest<T>(path, options, false);
    }
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    let code = "HTTP_ERROR";
    try {
      const errBody = await res.json();
      if (errBody?.error?.message) message = errBody.error.message;
      if (errBody?.error?.code) code = errBody.error.code;
      else if (errBody?.detail) message = String(errBody.detail);
    } catch {
      // ignore non-JSON error
    }
    throw new ApiError(message, res.status, code);
  }

  return (await res.json()) as T;
}

export interface ApiUser {
  id: string;
  full_name: string;
  phone: string;
  email: string | null;
  preferred_language: string;
  status: string;
  roles: string[];
  created_at: string;
}

export interface ApiTokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  user: ApiUser;
}

export const mangoApi = {
  health: () =>
    apiRequest<{ status: string; service: string; database: string; environment: string }>("/health"),

  // Auth
  register: (payload: {
    full_name: string;
    phone: string;
    email: string;
    password: string;
    role: string;
    business_name?: string;
    state?: string;
    district?: string;
  }) =>
    apiRequest<ApiTokenResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    apiRequest<ApiTokenResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  logout: (refresh_token: string) =>
    apiRequest<{ message: string }>("/auth/logout", {
      method: "POST",
      body: JSON.stringify({ refresh_token }),
    }),

  me: () => apiRequest<ApiUser>("/auth/me"),
  updateMe: (payload: Record<string, unknown>) =>
    apiRequest<ApiUser>("/users/me", { method: "PATCH", body: JSON.stringify(payload) }),

  // Catalog
  listCategories: () => apiRequest<Array<{ id: string; slug: string; name: string }>>("/categories"),
  listVarieties: () => apiRequest<Array<{ id: string; name: string; origin_state?: string }>>("/varieties"),
  listListings: (query = "") =>
    apiRequest<{ items: Array<Record<string, unknown>>; total: number; page: number; page_size: number }>(
      `/listings${query ? `?${query}` : ""}`
    ),
  createListing: (payload: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>("/listings", { method: "POST", body: JSON.stringify(payload) }),
  adjustInventory: (listingId: string, payload: { movement_type: string; quantity_delta_kg: number; note?: string }) =>
    apiRequest(`/listings/${listingId}/inventory`, { method: "POST", body: JSON.stringify(payload) }),

  // Cart & Orders
  getCart: () => apiRequest("/cart"),
  upsertCartItem: (listing_id: string, quantity_kg: number) =>
    apiRequest("/cart/items", { method: "PUT", body: JSON.stringify({ listing_id, quantity_kg }) }),
  checkout: (payload: { shipping_address: string; payment_method: string; promo_code?: string }) =>
    apiRequest("/checkout", { method: "POST", body: JSON.stringify(payload) }),
  listOrders: () => apiRequest("/orders"),
  updateOrderStatus: (orderId: string, status: string, note?: string) =>
    apiRequest(`/orders/${orderId}/status`, { method: "PATCH", body: JSON.stringify({ status, note }) }),
  cancelOrder: (orderId: string) =>
    apiRequest(`/orders/${orderId}/cancel`, { method: "POST" }),

  // Payments
  createPayment: (payload: { order_id: string; provider: string; idempotency_key: string }) =>
    apiRequest("/payments", { method: "POST", body: JSON.stringify(payload) }),

  // Sellers & Profiles
  listSellers: () => apiRequest("/sellers"),
  getSeller: (id: string) => apiRequest(`/sellers/${id}`),

  // Reviews, Bids, Messaging & Notifications
  addReview: (listingId: string, payload: { rating: number; review: string }) =>
    apiRequest(`/listings/${listingId}/reviews`, { method: "POST", body: JSON.stringify(payload) }),
  createBid: (payload: { listing_id: string; quantity_kg: number; offered_price_per_kg: number }) =>
    apiRequest("/bids", { method: "POST", body: JSON.stringify(payload) }),
  listNotifications: () => apiRequest("/notifications"),
  markAllNotificationsRead: () => apiRequest("/notifications/read-all", { method: "POST" }),
  listConversations: () => apiRequest("/conversations"),
  sendMessage: (conversationId: string, body: string) =>
    apiRequest(`/conversations/${conversationId}/messages`, {
      method: "POST",
      body: JSON.stringify({ body }),
    }),

  // Shipments & Market Prices
  getOrderShipment: (orderId: string) => apiRequest(`/orders/${orderId}/shipment`),
  listMarketPrices: () => apiRequest("/market-prices"),

  // Admin
  adminOverview: () => apiRequest("/admin/overview"),
  adminAuditLogs: () => apiRequest("/admin/audit-logs"),

  // Smart Bidding & Compare
  counterBid: (bidId: string, payload: { counter_price_per_kg: number; note?: string; extend_hours?: number }) =>
    apiRequest(`/bids/${bidId}/counter`, { method: "POST", body: JSON.stringify(payload) }),
  getBidHistory: (bidId: string) => apiRequest(`/bids/${bidId}/history`),
  compareListings: (ids: string[]) =>
    apiRequest(`/listings/compare?${ids.map((id) => `ids=${encodeURIComponent(id)}`).join("&")}`),

  // AI Studio
  aiStatus: () => apiRequest<{ external_llm_configured: boolean; external_vision_configured: boolean; note: string }>("/ai/status"),
  aiGenerateDescription: (payload: Record<string, unknown>) =>
    apiRequest<{ description: string; engine_mode: string; external_llm_configured: boolean }>("/ai/generate-description", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  aiAssessImage: async (file: File, listingId?: string) => {
    const baseUrl = getApiBaseUrl();
    if (!baseUrl) throw new ApiError("API not configured", 0, "NOT_CONFIGURED");
    const form = new FormData();
    form.append("file", file);
    if (listingId) form.append("listing_id", listingId);
    const token = getStoredAccessToken();
    const res = await fetch(`${baseUrl}/ai/assess-image`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      body: form,
    });
    if (!res.ok) throw new ApiError(`Assessment failed (${res.status})`, res.status);
    return res.json();
  },
  aiRecommendations: (listingId?: string) =>
    apiRequest(`/ai/recommendations${listingId ? `?listing_id=${encodeURIComponent(listingId)}` : ""}`),
  aiDemandForecast: () => apiRequest("/ai/demand-forecast"),
  aiPriceTrends: () => apiRequest("/ai/price-trends"),

  // Logistics, Cold Storage & GPS
  listStorageFacilities: () => apiRequest("/storage-facilities"),
  createStorageBooking: (payload: { facility_id: string; quantity_kg: number; start_date: string; end_date: string; purpose?: string }) =>
    apiRequest("/storage-bookings", { method: "POST", body: JSON.stringify(payload) }),
  listTransporters: () => apiRequest("/transporters"),
  addGpsUpdate: (shipmentId: string, payload: Record<string, unknown>) =>
    apiRequest(`/shipments/${shipmentId}/gps-updates`, { method: "POST", body: JSON.stringify(payload) }),

  // Exports & Certificates
  getExportChecklist: (country: string) => apiRequest(`/exports/checklists/${encodeURIComponent(country)}`),
  listExportOrders: () => apiRequest("/exports/orders"),
  createExportOrder: (payload: Record<string, unknown>) =>
    apiRequest("/exports/orders", { method: "POST", body: JSON.stringify(payload) }),
  updateExportDocument: (docId: string, payload: Record<string, unknown>) =>
    apiRequest(`/exports/documents/${docId}`, { method: "PATCH", body: JSON.stringify(payload) }),
  listCertificates: () => apiRequest("/exports/certificates"),
  createCertificate: (payload: Record<string, unknown>) =>
    apiRequest("/exports/certificates", { method: "POST", body: JSON.stringify(payload) }),
};
