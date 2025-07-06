import { cookies } from 'next/headers'
import { BACKEND_BASE_URL } from './config'

interface ApiResponse<T> {
  error: string
  result: T
}

const defaultHeaders = { 'Content-Type': 'application/json' }

export async function serverRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  // 1) Await cookies() to get the ReadonlyRequestCookies object
  const store = await cookies()
  const authToken = store.get('authToken')?.value ?? null

  // 2) Build headers
  const headers = new Headers({
    ...defaultHeaders,
    ...(options.headers || {}),
  })
  if (authToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${authToken}`)
  }

  // 3) Fetch with credentials
  const res = await fetch(`${BACKEND_BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  })

  // 4) Parse envelope
  const body = (await res.json()) as ApiResponse<any>
  if (!res.ok || body.error) {
    throw new Error(body.error || `HTTP ${res.status}`)
  }
  return body.result as T
}
