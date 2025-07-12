'use client'
import { createContext, useContext, useState, useEffect } from 'react'
import Cookies from 'js-cookie'
import { logout as nextLogout } from '@/lib/logout'
import type { Session } from 'next-auth'

export interface UserInfo {
  id: number
  twitter_id: string
  username: string
  display_name: string
  role_name: string
  profile_url: string
}

export interface AuthState {
  user?: UserInfo
  accessToken?: string
  refreshToken?: string
}

interface AuthContextValue {
  auth: AuthState
  setAuth: (state: AuthState) => void
  clearAuth: () => void
}

const AuthContext = createContext<AuthContextValue>({
  auth: {},
  setAuth: () => {},
  clearAuth: () => {},
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [auth, setAuthState] = useState<AuthState>({})

  useEffect(() => {
    if (typeof window === 'undefined') return
    const accessToken = localStorage.getItem('authToken') || ''
    const refreshToken = localStorage.getItem('refreshToken') || ''
    const userStr = localStorage.getItem('user')
    if (accessToken && userStr) {
      try {
        setAuthState({
          accessToken,
          refreshToken,
          user: JSON.parse(userStr) as UserInfo,
        })
      } catch {
        // ignore JSON errors
      }
    }
  }, [])

  function setAuth(state: AuthState) {
    setAuthState(state)
    if (typeof window !== 'undefined') {
      if (state.accessToken)
        localStorage.setItem('authToken', state.accessToken)
      if (state.refreshToken)
        localStorage.setItem('refreshToken', state.refreshToken)
      if (state.user)
        localStorage.setItem('user', JSON.stringify(state.user))
      Cookies.set('authToken', state.accessToken ?? '', { sameSite: 'lax' })
      Cookies.set('refreshToken', state.refreshToken ?? '', { sameSite: 'lax' })
    }
  }

  function clearAuth() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('authToken')
      localStorage.removeItem('refreshToken')
      localStorage.removeItem('user')
    }
    Cookies.remove('authToken')
    Cookies.remove('refreshToken')
    nextLogout()
    setAuthState({})
  }

  return (
    <AuthContext.Provider value={{ auth, setAuth, clearAuth }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
