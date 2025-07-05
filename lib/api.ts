import { BACKEND_BASE_URL, APP_BASE_URL } from './config';

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(url, options);
  if (!res.ok) {
    throw new Error(await res.text());
  }
  return res.json() as Promise<T>;
}

export function backendRequest<T>(path: string, options?: RequestInit) {
  return request<T>(`${BACKEND_BASE_URL}${path}`, options);
}

export function appRequest<T>(path: string, options?: RequestInit) {
  return request<T>(`${APP_BASE_URL}${path}`, options);
}