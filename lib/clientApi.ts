import Cookies from 'js-cookie'
import { BACKEND_BASE_URL } from './config'

interface ApiResponse<T> {
  error: string
  result: T
}

const defaultHeaders = { 'Content-Type': 'application/json' }

function getClientToken(): string | null {
  if (typeof window === 'undefined') return null
  const ls = localStorage.getItem("authToken")

  if (ls) return ls
  return (
    Cookies.get('authToken') ||
    Cookies.get('access_token') ||
    Cookies.get('token') ||
    null
  )
}

export async function clientRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getClientToken()

  const headers = new Headers({ ...defaultHeaders, ...(options.headers || {}) })
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`)
  }
  const res = await fetch(`${BACKEND_BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  })
  const body = (await res.json()) as ApiResponse<any>
  if (!res.ok || body.error) throw new Error(body.error || `HTTP ${res.status}`)
  return body.result as T
}