'use client'
import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import Cookies from 'js-cookie'
import { logout as nextLogout } from '@/src/presentation/utils/logout'
import type { Session } from 'next-auth'
import { ImageResponse } from '@/types/image'

export interface UserInfo {
  id: number | string
  username: string
  email: string
  profile: ImageResponse | null
  role: string
  provider: string
  created_at: string
  twitter_username?: string
  wallet_address?: string
  bio?: string
}

export interface AuthState {
  user?: UserInfo
  accessToken?: string
  refreshToken?: string
}

interface AuthContextValue {
  auth: AuthState | null
  setAuth: (state: AuthState | null) => void
  clearAuth: () => void
  isAuthenticated: boolean
  isLoading: boolean
}

// Storage keys matching AuthSyncManager
const STORAGE_KEYS = {
  ACCESS_TOKEN: 'authToken',
  REFRESH_TOKEN: 'refreshToken',
  USER_DATA: 'auth_user', // Changed to match AuthSyncManager
  LAST_SYNC: 'auth_last_sync',
  BACKEND_SESSION_VALID: 'backend_session_valid'
} as const

const AuthContext = createContext<AuthContextValue>({
  auth: null,
  setAuth: () => {},
  clearAuth: () => {},
  isAuthenticated: false,
  isLoading: true,
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [auth, setAuthState] = useState<AuthState | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Utility function to validate tokens
  const isValidToken = useCallback((token: string | null): boolean => {
    if (!token) return false
    try {
      const parts = token.split('.')
      return parts.length === 3
    } catch {
      return false
    }
  }, [])

  // Initialize auth from storage on mount
  useEffect(() => {
    if (typeof window === 'undefined') {
      setIsLoading(false)
      return
    }

    const initializeAuth = () => {
      try {
        const accessToken = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN)
        const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN)
        const userStr = localStorage.getItem(STORAGE_KEYS.USER_DATA)
        
        if (isValidToken(accessToken) && isValidToken(refreshToken) && userStr) {
          try {
            const user = JSON.parse(userStr) as UserInfo
            setAuthState({
              accessToken: accessToken!,
              refreshToken: refreshToken!,
              user,
            })
          } catch (error) {
            console.error('Error parsing stored user data:', error)
            // Clear corrupted data
            clearStorageData()
          }
        }
      } catch (error) {
        console.error('Error initializing auth from storage:', error)
      } finally {
        setIsLoading(false)
      }
    }

    initializeAuth()
  }, [isValidToken])

  // Helper function to clear storage data
  const clearStorageData = useCallback(() => {
    if (typeof window === 'undefined') return

    try {
      Object.values(STORAGE_KEYS).forEach(key => {
        localStorage.removeItem(key)
      })
      Cookies.remove('authToken')
      Cookies.remove('refreshToken')
    } catch (error) {
      console.error('Error clearing storage data:', error)
    }
  }, [])

  // Enhanced setAuth function
  const setAuth = useCallback((state: AuthState | null) => {
    setAuthState(state)
    
    if (typeof window === 'undefined') return

    if (state === null) {
      // Clear all data
      clearStorageData()
      return
    }

    try {
      // Validate tokens before storing
      if (state.accessToken && !isValidToken(state.accessToken)) {
        console.warn('Invalid access token provided')
        return
      }

      if (state.refreshToken && !isValidToken(state.refreshToken)) {
        console.warn('Invalid refresh token provided')
        return
      }

      // Store tokens and user data
      if (state.accessToken) {
        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, state.accessToken)
        Cookies.set('authToken', state.accessToken, { 
          sameSite: 'lax',
          expires: 7 // 7 days
        })
      }

      if (state.refreshToken) {
        localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, state.refreshToken)
        Cookies.set('refreshToken', state.refreshToken, { 
          sameSite: 'lax',
          expires: 30 // 30 days
        })
      }

      if (state.user) {
        localStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(state.user))
      }

      // Mark backend session as valid
      localStorage.setItem(STORAGE_KEYS.BACKEND_SESSION_VALID, 'true')
      localStorage.setItem(STORAGE_KEYS.LAST_SYNC, Date.now().toString())

    } catch (error) {
      console.error('Error saving auth state to storage:', error)
    }
  }, [isValidToken, clearStorageData])

  // Enhanced clearAuth function
  const clearAuth = useCallback(() => {
    console.log('Clearing auth state...')
    
    // Clear state
    setAuthState(null)
    
    // Clear storage
    clearStorageData()
    
    // Call NextAuth logout
    try {
      nextLogout()
    } catch (error) {
      console.error('Error during NextAuth logout:', error)
    }
  }, [clearStorageData])

  // Computed values
  const isAuthenticated = Boolean(
    auth?.accessToken && 
    auth?.refreshToken && 
    auth?.user?.id
  )

  // Context value
  const contextValue: AuthContextValue = {
    auth,
    setAuth,
    clearAuth,
    isAuthenticated,
    isLoading,
  }

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  
  return context
}

// Additional utility hooks for convenience
export const useUser = () => {
  const { auth } = useAuth()
  return auth?.user || null
}

export const useAuthToken = () => {
  const { auth } = useAuth()
  return auth?.accessToken || null
}

export const useAuthStatus = () => {
  const { isAuthenticated, isLoading } = useAuth()
  
  return {
    isAuthenticated,
    isLoading,
    isUnauthenticated: !isAuthenticated && !isLoading,
  }
}