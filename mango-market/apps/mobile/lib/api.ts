import { clearTokens, getAccessToken, getRefreshToken, saveTokens } from "./storage";

/**
 * Shared FastAPI REST client matching apps/web/lib/api-client.ts contracts.
 * Reads base URL strictly from EXPO_PUBLIC_API_URL.
 */
export function getMobileApiUrl(): string | null {
  const url = process.env.EXPO_PUBLIC_API_URL?.trim();
  return url ? url.replace(/\/$/, "") : null;
}

export class MobileApiError extends Error {
  status: number;
  isOffline: boolean;

  constructor(message: string, status = 0, isOffline = false) {
    super(message);
    this.status = status;
    this.isOffline = isOffline;
  }
}

async function refreshAccessToken(baseUrl: string): Promise<string | null> {
  const rt = await getRefreshToken();
  if (!rt) return null;
  try {
    const res = await fetch(`${baseUrl}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: rt }),
    });
    if (!res.ok) {
      await clearTokens();
      return null;
    }
    const data = (await res.json()) as { access_token: string; refresh_token: string };
    await saveTokens(data.access_token, data.refresh_token);
    return data.access_token;
  } catch {
    return null;
  }
}

export async function mobileApiRequest<T>(
  path: string,
  options: RequestInit = {},
  retry = true
): Promise<T> {
  const baseUrl = getMobileApiUrl();
  if (!baseUrl) {
    throw new MobileApiError("EXPO_PUBLIC_API_URL not configured — running offline demo mode.", 0, true);
  }

  const token = await getAccessToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> | undefined),
  };
  if (options.body && !(options.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${baseUrl}${path}`, { ...options, headers });
  } catch {
    throw new MobileApiError("Cannot reach Mango Market server. Check your connection.", 0, true);
  }

  if (res.status === 401 && retry) {
    const nextToken = await refreshAccessToken(baseUrl);
    if (nextToken) {
      return mobileApiRequest<T>(path, options, false);
    }
  }

  if (!res.ok) {
    let msg = `Server error (${res.status})`;
    try {
      const json = await res.json();
      msg = json?.error?.message ?? json?.detail ?? msg;
    } catch {
      // ignore
    }
    throw new MobileApiError(msg, res.status, false);
  }

  return (await res.json()) as T;
}

export const mobileApi = {
  health: () => mobileApiRequest<{ status: string; database: string }>("/health"),

  login: (email: string, password: string) =>
    mobileApiRequest<{
      access_token: string;
      refresh_token: string;
      user: { id: string; full_name: string; email: string; phone: string; roles: string[] };
    }>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),

  register: (payload: {
    full_name: string;
    phone: string;
    email: string;
    password: string;
    role: string;
    business_name?: string;
    state?: string;
  }) =>
    mobileApiRequest<{
      access_token: string;
      refresh_token: string;
      user: { id: string; full_name: string; email: string; phone: string; roles: string[] };
    }>("/auth/register", { method: "POST", body: JSON.stringify(payload) }),

  logout: async () => {
    const rt = await getRefreshToken();
    if (rt) {
      await mobileApiRequest("/auth/logout", {
        method: "POST",
        body: JSON.stringify({ refresh_token: rt }),
      }).catch(() => {});
    }
    await clearTokens();
  },

  listListings: () => mobileApiRequest<{ items: Array<Record<string, unknown>> }>("/listings"),

  assessMangoImage: async (uri: string, filename = "harvest.jpg") => {
    const form = new FormData();
    form.append("file", {
      uri,
      name: filename,
      type: "image/jpeg",
    } as unknown as Blob);
    return mobileApiRequest<{
      predicted_grade?: string;
      predicted_ripeness?: string;
      engine_mode: string;
      disclaimer: string;
    }>("/ai/assess-image", { method: "POST", body: form });
  },

  updateLanguage: (code: string) =>
    mobileApiRequest("/users/me", {
      method: "PATCH",
      body: JSON.stringify({ preferred_language: code }),
    }),
};
