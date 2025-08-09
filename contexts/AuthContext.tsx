'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { authApi, usersApi } from '@/src/infrastructure/api';
import type { DtoUserResponse } from '@/src/infrastructure/api';
import { apiClient } from '@/src/infrastructure/api/axios-instance';
import { toast } from '@/src/presentation/utils/toast';
import { showErrorToast } from '@/src/presentation/utils/errorHandler';

interface AuthContextType {
  user: DtoUserResponse | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (username: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<DtoUserResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Check if user is authenticated on mount
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        setLoading(false);
        return;
      }

      // Try to get current user
      const response = await usersApi.getCurrentUserApiV1UsersMeGet();
      
      if (response.success && response.data) {
        setUser(response.data);
      } else {
        // Token is invalid, clear it
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        // Token cleared from localStorage
      }
    } catch (error: any) {
      console.error('Auth check failed:', error);
      // Only clear tokens if it's an auth error (401/403), not server errors (500)
      if (error.message?.includes('401') || error.message?.includes('403')) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        // Token cleared from localStorage
      }
      // For other errors (like 500), keep the token and let user continue
      // The backend might be temporarily unavailable
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await authApi.loginApiV1AuthLoginPost({
        formData: { username: email, password },
      });
      
      if (response.data) {
        const { user, access_token, refresh_token, expires_in } = response.data;
        
        // Store tokens
        localStorage.setItem('access_token', access_token);
        localStorage.setItem('refresh_token', refresh_token);
        
        // Calculate expiry time
        const expiresAt = Date.now() + (expires_in * 1000);
        localStorage.setItem('token_expires_at', expiresAt.toString());
        
        // Set user
        setUser(user);
        
        // Redirect to dashboard
        toast.success('Login successful!');
        router.push('/dashboard');
      } else {
        throw new Error('Login failed');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      showErrorToast(error, 'Login failed. Please try again.');
      throw error;
    }
  };

  const signup = async (username: string, email: string, password: string) => {
    try {
      const response = await authApi.registerApiV1AuthRegisterPost({
        dtoUserRegister: { username, email, password },
      });
      
      if (response.data) {
        toast.success('Account created successfully! Please check your email for verification.');
        router.push('/login');
      } else {
        throw new Error('Signup failed');
      }
    } catch (error: any) {
      console.error('Signup error:', error);
      showErrorToast(error, 'Signup failed. Please try again.');
      throw error;
    }
  };

  const logout = async () => {
    try {
      // Clear tokens
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('token_expires_at');
      
      // Clear API client token
      apiClient.clearToken();
      
      // Clear user
      setUser(null);
      
      // Redirect to home
      toast.success('Logged out successfully');
      router.push('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const refreshToken = async () => {
    try {
      const refreshTokenValue = localStorage.getItem('refresh_token');
      if (!refreshTokenValue) {
        throw new Error('No refresh token available');
      }

      // TODO: Implement when refresh API is available in OpenAPI spec
      const response = await apiClient.post<{
        success: boolean;
        data: {
          access_token: string;
          expires_in: number;
        };
      }>('/auth/refresh', {
        refresh_token: refreshTokenValue
      });
      
      if (response.success && response.data) {
        const { access_token, expires_in } = response.data;
        
        // Store new token
        localStorage.setItem('access_token', access_token);
        
        // Calculate expiry time
        const expiresAt = Date.now() + (expires_in * 1000);
        localStorage.setItem('token_expires_at', expiresAt.toString());
        
        // Update API client
        apiClient.setToken(access_token);
      } else {
        throw new Error('Token refresh failed');
      }
    } catch (error) {
      console.error('Token refresh error:', error);
      // Force logout if refresh fails
      await logout();
      throw error;
    }
  };

  // Auto-refresh token before expiry
  useEffect(() => {
    if (!user) return;

    const checkAndRefreshToken = async () => {
      const expiresAt = localStorage.getItem('token_expires_at');
      if (!expiresAt) return;

      const expiryTime = parseInt(expiresAt);
      const currentTime = Date.now();
      const timeUntilExpiry = expiryTime - currentTime;

      // Refresh if token expires in less than 5 minutes
      if (timeUntilExpiry < 5 * 60 * 1000) {
        try {
          await refreshToken();
        } catch (error) {
          console.error('Auto-refresh failed:', error);
        }
      }
    };

    // Check every minute
    const interval = setInterval(checkAndRefreshToken, 60 * 1000);
    
    // Initial check
    checkAndRefreshToken();

    return () => clearInterval(interval);
  }, [user]);

  const value = {
    user,
    loading,
    login,
    signup,
    logout,
    refreshToken,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Higher-order component for protected routes
export function withAuth<P extends object>(Component: React.ComponentType<P>) {
  return function ProtectedComponent(props: P) {
    const { isAuthenticated, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
      if (!loading && !isAuthenticated) {
        router.replace('/login');
      }
    }, [loading, isAuthenticated, router]);

    if (loading) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" />
        </div>
      );
    }

    if (!isAuthenticated) {
      return null;
    }

    return <Component {...props} />;
  };
}