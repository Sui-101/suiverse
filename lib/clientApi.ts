import { BACKEND_BASE_URL } from "./config";
import { BackendResponse } from "@/types/response";
import Cookies from "js-cookie";

interface TokenPayload {
  access_token: string;
  refresh_token: string;
}

let refreshPromise: Promise<boolean> | null = null;

function readToken(key: string) {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem(key) ?? Cookies.get(key) ?? '';
}

function writeTokens(access: string, refresh: string) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('authToken', access);
    localStorage.setItem('refreshToken', refresh);
  }
  Cookies.set('authToken', access, { sameSite: 'lax' });
  Cookies.set('refreshToken', refresh, { sameSite: 'lax' });
}

/**
 * Hit your refresh endpoint to rotate tokens.
 * On success, updates both localStorage _and_ a normal cookie
 * so subsequent calls always find a token.
 */
async function refreshAccessToken(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${BACKEND_BASE_URL}/api/auth/twitter/refresh`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh_token: readToken('refreshToken') })
        });
        
        if (!res.ok) {
          console.error('Token refresh failed:', res.status);
          return false;
        }
        
        const body = await res.json() as BackendResponse<TokenPayload>;
        
        if (!body.success || !body.data) {
          console.error('Token refresh failed:', body.error?.message);
          return false;
        }
        
        writeTokens(body.data.access_token, body.data.refresh_token);
        return true;
      } catch (e) {
        console.error('Failed to refresh token', e);
        return false;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

/**
 * A drop-in fetch replacement for your browser UI.
 * • Always includes any HttpOnly cookies (via credentials: 'include')
 * • Attaches `Authorization: Bearer <token>` if we can find one
 * • On 401, tries to refresh once then retries
 * • Returns the actual data from backend response
 */
export async function clientRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${BACKEND_BASE_URL}${path}`;

  // build our headers
  const headers = new Headers({
    "Content-Type": "application/json",
    ...((options.headers as Record<string, string>) || {}),
  });

  // 1) try localStorage, 2) fall back to cookie
  let token = readToken('authToken');
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  // shared fetch options
  const fetchOpts: RequestInit = {
    ...options,
    headers,
    credentials: "include",
  };

  // 1st attempt
  let res = await fetch(url, fetchOpts);

  // if 401, refresh + retry
  if (res.status === 401) {
    const ok = await refreshAccessToken();
    if (ok) {
      token = readToken('authToken');
      if (token) headers.set('Authorization', `Bearer ${token}`);
      res = await fetch(url, { ...fetchOpts, headers });
    }
  }

  // parse response
  const body = await res.json().catch((e) => {
    throw new Error(`Invalid JSON from ${url}: ${e}`);
  }) as BackendResponse<T>;

  // handle HTTP or API‐level errors
  if (!res.ok || !body.success) {
    const msg = body.error?.message || res.statusText || 'Request failed';
    throw new Error(`Request failed (${res.status}): ${msg}`);
  }

  // Return the data directly
  return body.data as T;
}