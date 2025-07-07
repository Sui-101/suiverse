import { cookies } from "next/headers";
import { BACKEND_BASE_URL } from "./config";

interface ApiResponse<T> {
  error:  string;
  result: T;
}

const defaultHeaders = { "Content-Type": "application/json" };

interface TokenPayload {
  access_token:  string;
  refresh_token: string;
}

/**
 * Refresh the server-side access token, updating HttpOnly cookies via Next.js.
 * Returns the new access_token string, or null on failure.
 */
async function refreshServerAccessToken(): Promise<string | null> {
  const store = await cookies();
  const current = store.get("refreshToken")?.value ?? null;
  if (!current) return null;

  const res = await fetch(`${BACKEND_BASE_URL}/api/auth/refresh`, {
    method:      "POST",
    headers:     defaultHeaders,
    credentials: "include",
    body:        JSON.stringify({ refresh_token: current }),
  });
  if (!res.ok) return null;

  const body = (await res.json()) as ApiResponse<TokenPayload>;
  const { access_token, refresh_token } = body.result;

  // Set HttpOnly cookies for the browser
  store.set("authToken",  access_token,  { httpOnly: true, secure: true, sameSite: "none", path: "/" });
  store.set("refreshToken", refresh_token, { httpOnly: true, secure: true, sameSite: "none", path: "/" });

  return access_token;
}

/**
 * Generic server-side API caller for Next.js.
 * - Reads HttpOnly authToken cookie via cookies().
 * - Attaches Authorization header.
 * - On 401, will refresh via refreshServerAccessToken() and retry once.
 */
export async function serverRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const store = await cookies();
  const token = store.get("authToken")?.value ?? null;

  const headers = new Headers({
    ...defaultHeaders,
    ...(options.headers || {}),
  });
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let res = await fetch(`${BACKEND_BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  if (res.status === 401) {
    const newToken = await refreshServerAccessToken();
    if (newToken) {
      headers.set("Authorization", `Bearer ${newToken}`);
      res = await fetch(`${BACKEND_BASE_URL}${path}`, { ...options, headers, credentials: "include" });
    }
  }

  const body = (await res.json()) as ApiResponse<T>;
  if (!res.ok) {
    throw new Error(body.error || `HTTP ${res.status}`);
  }

  return body.result as T;
}
