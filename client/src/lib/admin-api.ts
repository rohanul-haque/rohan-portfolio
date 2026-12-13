import type { ChangePasswordInput, LoginInput } from "@rohan/shared";
import { publicEnv } from "@/lib/env";

const API = publicEnv.NEXT_PUBLIC_API_URL;

export type AdminUser = {
  _id: string;
  name: string;
  email: string;
  avatar?: { url: string; publicId: string; alt?: string } | null;
  lastLoginAt?: string;
  passwordChangedAt?: string;
  createdAt: string;
  updatedAt: string;
};

export class AdminApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "AdminApiError";
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  formData?: FormData;
  signal?: AbortSignal;
};

type Envelope<T> =
  | { success: true; data: T; meta?: unknown }
  | { success: false; error: { code: string; message: string; details?: unknown } };

const LOGIN_PATH = "/dashboard/login";

/** Session is gone: clear the (httpOnly) cookie server-side first, otherwise proxy.ts would bounce us back. */
async function redirectToLogin(): Promise<never> {
  if (typeof window === "undefined") throw new AdminApiError(401, "UNAUTHORIZED", "Not authenticated");
  if (window.location.pathname !== LOGIN_PATH) {
    await fetch(`${API}/auth/logout`, { method: "POST", credentials: "include" }).catch(() => undefined);
    const next = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.href = new URL(`${LOGIN_PATH}?next=${next}`, window.location.origin).href;
  }
  throw new AdminApiError(401, "UNAUTHORIZED", "Not authenticated");
}

async function requestEnvelope<T>(url: string, opts: RequestOptions, redirectOn401: boolean): Promise<{ data: T; meta?: unknown }> {
  const headers: Record<string, string> = {};
  let body: BodyInit | undefined;
  if (opts.formData) {
    body = opts.formData; // the browser sets the multipart boundary
  } else if (opts.body !== undefined) {
    headers["content-type"] = "application/json";
    body = JSON.stringify(opts.body);
  }

  let res: Response;
  try {
    res = await fetch(url, { method: opts.method ?? "GET", headers, body, credentials: "include", signal: opts.signal });
  } catch {
    throw new AdminApiError(0, "NETWORK_ERROR", "Could not reach the server. Check your connection.");
  }

  if (res.status === 204) return { data: undefined as T };

  const json = (await res.json().catch(() => null)) as Envelope<T> | null;
  if (res.ok && json?.success) return { data: json.data, meta: json.meta };

  if (res.status === 401 && redirectOn401) return redirectToLogin();
  if (json && !json.success) {
    throw new AdminApiError(res.status, json.error.code, json.error.message, json.error.details);
  }
  throw new AdminApiError(res.status, "INTERNAL", "Unexpected server response");
}

async function request<T>(url: string, opts: RequestOptions, redirectOn401: boolean): Promise<T> {
  return (await requestEnvelope<T>(url, opts, redirectOn401)).data;
}

/** Like `adminApi`, but also returns the envelope's `meta` (pagination, counts) for list endpoints. */
export function adminApiWithMeta<T, M>(path: string, opts: RequestOptions = {}): Promise<{ data: T; meta: M }> {
  return requestEnvelope<T>(`${API}/admin${path}`, opts, true) as Promise<{ data: T; meta: M }>;
}

/** Authenticated calls to `/admin/*`. A 401 sends the user to the login page. */
export function adminApi<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  return request<T>(`${API}/admin${path}`, opts, true);
}

export const authApi = {
  login: async (input: LoginInput) =>
    (await request<{ admin: AdminUser }>(`${API}/auth/login`, { method: "POST", body: input }, false)).admin,
  logout: () => request<void>(`${API}/auth/logout`, { method: "POST" }, false),
  me: async () => (await request<{ admin: AdminUser }>(`${API}/auth/me`, {}, true)).admin,
  changePassword: async (input: ChangePasswordInput) =>
    (await request<{ admin: AdminUser }>(`${API}/auth/password`, { method: "PATCH", body: input }, false)).admin,
};
