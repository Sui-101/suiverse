/**
 * Clean Auth Provider
 * 
 * Authentication provider using clean architecture patterns
 */

'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useAuth } from '@/presentation/hooks/auth/useAuth';

interface User {
  id: string;
  username: string;
  email: string;
  role: string;
  avatar?: string;
}

interface CleanAuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: any) => Promise<void>;
  logout: () => void;
}

const CleanAuthContext = createContext<CleanAuthContextType | undefined>(undefined);

export function CleanAuthProvider({ children }: { children: ReactNode }) {
  const { auth, isLoading: authLoading } = useAuth();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(authLoading);
  }, [authLoading]);

  const login = async (credentials: any) => {
    // Implement login logic
  };

  const logout = () => {
    // Implement logout logic
  };

  const value: CleanAuthContextType = {
    user: auth?.user || null,
    isAuthenticated: !!auth?.user,
    isLoading,
    login,
    logout,
  };

  return (
    <CleanAuthContext.Provider value={value}>
      {children}
    </CleanAuthContext.Provider>
  );
}

export function useCleanAuth() {
  const context = useContext(CleanAuthContext);
  if (context === undefined) {
    throw new Error('useCleanAuth must be used within a CleanAuthProvider');
  }
  return context;
}

export function useCurrentUser() {
  const { user, isAuthenticated, isLoading } = useCleanAuth();
  return { user, isAuthenticated, isLoading };
}

export function useAuthActions() {
  const { login, logout } = useCleanAuth();
  return { login, logout };
}

export function useAuthSession() {
  const { user, isAuthenticated } = useCleanAuth();
  return { user, isAuthenticated };
}