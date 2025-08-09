/**
 * Auth Bridge Hook
 * 
 * Migration bridge that provides backward compatibility for legacy useAuth
 * while gradually introducing clean architecture
 */

import { useCleanAuth } from './useCleanAuth';

// Re-export types for backward compatibility
export interface UserInfo {
  id: number;
  username: string;
  email: string;
  profile: any | null;
  role: string;
  provider: string;
  created_at: string;
  twitter_username?: string;
  wallet_address?: string;
  bio?: string;
}

export interface AuthState {
  user?: UserInfo;
  accessToken?: string;
  refreshToken?: string;
}

interface AuthContextValue {
  auth: AuthState | null;
  setAuth: (state: AuthState | null) => void;
  clearAuth: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

/**
 * Bridge hook that maintains legacy API while using clean architecture internally
 * This can be used as a drop-in replacement for the old useAuth hook
 */
export function useAuthBridge(): AuthContextValue {
  const cleanAuth = useCleanAuth();

  return {
    auth: cleanAuth.auth,
    setAuth: cleanAuth.setAuth,
    clearAuth: cleanAuth.clearAuth,
    isAuthenticated: cleanAuth.isAuthenticated,
    isLoading: cleanAuth.isLoading
  };
}

// Additional utility hooks for convenience (legacy compatibility)
export const useUser = () => {
  const { auth } = useAuthBridge();
  return auth?.user || null;
};

export const useAuthToken = () => {
  const { auth } = useAuthBridge();
  return auth?.accessToken || null;
};

export const useAuthStatus = () => {
  const { isAuthenticated, isLoading } = useAuthBridge();
  
  return {
    isAuthenticated,
    isLoading,
    isUnauthenticated: !isAuthenticated && !isLoading,
  };
};