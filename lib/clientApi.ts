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

function getClientRefreshToken(): string | null {
  if (typeof window === 'undefined') return null
  const ls = localStorage.getItem('refreshToken')
  if (ls) return ls
  return (
    Cookies.get('refreshToken') ||
    Cookies.get('refresh_token') ||
    null
  )
}

function setClientTokens(jwt: string, refresh: string) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('authToken', jwt)
    localStorage.setItem('refreshToken', refresh)
  }
  Cookies.set('authToken', jwt)
  Cookies.set('refreshToken', refresh)
}

async function refreshAccessToken(): Promise<string | null> {
  const refresh = getClientRefreshToken()
  if (!refresh) return null
  try {
    const res = await fetch(`${BACKEND_BASE_URL}/api/auth/refresh`, {
      method: 'POST',
      headers: defaultHeaders,
      body: JSON.stringify({ refresh_token: refresh }),
      credentials: 'include',
    })
    const body = (await res.json()) as ApiResponse<any>
    if (!res.ok || body.error) return null
    const newJwt = body.result.jwt as string
    const newRefresh = body.result.refresh_token as string
    setClientTokens(newJwt, newRefresh)
    return newJwt
  } catch (e) {
    console.error('Failed to refresh token', e)
    return null
  }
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
  let res = await fetch(`${BACKEND_BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  })
  if (res.status === 401) {
    const newToken = await refreshAccessToken()
    if (newToken) {
      headers.set('Authorization', `Bearer ${newToken}`)
      res = await fetch(`${BACKEND_BASE_URL}${path}`, {
        ...options,
        headers,
        credentials: 'include',
      })
    }
  }
  const body = (await res.json()) as ApiResponse<any>
  if (!res.ok || body.error) throw new Error(body.error || `HTTP ${res.status}`)
  return body.result as T
}