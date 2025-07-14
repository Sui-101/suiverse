'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api/client';
import { AuthResponse } from '@/types/auth';
import { UserResponse } from '@/types/user';
import Cookies from 'js-cookie';

interface AuthState {
  user: UserResponse | null;
  loading: boolean;
  error: string | null;
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  loginWithTwitter: (accessToken: string) => Promise<void>;
  signup: (username: string, email: string, password: string, name?: string) => Promise<void>;
  logout: () => void;
  updateUser: (user: UserResponse) => void;
  refreshAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    loading: true,
    error: null,
  });
  const router = useRouter();

  // Check authentication on mount
  useEffect(() => {
    checkAuth();
  }, []);

  // Set up token refresh interval
  useEffect(() => {
    if (!state.user) return;

    // Refresh token every 14 minutes (for 15 minute expiry)
    const interval = setInterval(() => {
      refreshAuth();
    }, 14 * 60 * 1000);

    return () => clearInterval(interval);
  }, [state.user]);

  const checkAuth = async () => {
    try {
      // First check if we have valid auth
      const isValid = await api.auth.validate();
      
      if (isValid) {
        // Get user profile
        const user = await api.user.profile();
        setState({ user, loading: false, error: null });
      } else {
        setState({ user: null, loading: false, error: null });
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      setState({ user: null, loading: false, error: null });
    }
  };

  const handleAuthResponse = (response: AuthResponse) => {
    // Store tokens in cookies
    Cookies.set('authToken', response.access_token, { 
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production'
    });
    Cookies.set('refreshToken', response.refresh_token, { 
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production'
    });

    // Store in localStorage as backup
    if (typeof window !== 'undefined') {
      localStorage.setItem('authToken', response.access_token);
      localStorage.setItem('refreshToken', response.refresh_token);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      const response = await api.auth.login({ email, password });
      handleAuthResponse(response);
      
      // Get full user profile
      const user = await api.user.profile();
      setState({ user, loading: false, error: null });
      
      router.push('/profile');
    } catch (error: any) {
      setState(prev => ({ 
        ...prev, 
        loading: false, 
        error: error.message || 'Login failed' 
      }));
      throw error;
    }
  };

  const loginWithTwitter = async (accessToken: string) => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      const response = await api.auth.sync({ access_token: accessToken });
      handleAuthResponse(response);
      
      const user = await api.user.profile();
      setState({ user, loading: false, error: null });
      
      router.push('/profile');
    } catch (error: any) {
      setState(prev => ({ 
        ...prev, 
        loading: false, 
        error: error.message || 'Twitter login failed' 
      }));
      throw error;
    }
  };

  const signup = async (username: string, email: string, password: string, name?: string) => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      await api.auth.signup({ username, email, password, name });
      
      // Show success message
      setState(prev => ({ ...prev, loading: false }));
      
      // Redirect to login or verification page
      router.push('/auth/verify-email');
    } catch (error: any) {
      setState(prev => ({ 
        ...prev, 
        loading: false, 
        error: error.message || 'Signup failed' 
      }));
      throw error;
    }
  };

  const logout = () => {
    // Clear all auth data
    Cookies.remove('authToken');
    Cookies.remove('refreshToken');
    
    if (typeof window !== 'undefined') {
      localStorage.removeItem('authToken');
      localStorage.removeItem('refreshToken');
    }
    
    setState({ user: null, loading: false, error: null });
    router.push('/');
  };

  const updateUser = (user: UserResponse) => {
    setState(prev => ({ ...prev, user }));
  };

  const refreshAuth = async () => {
    try {
      const refreshToken = Cookies.get('refreshToken') || localStorage.getItem('refreshToken');
      
      if (!refreshToken) {
        logout();
        return;
      }

      const response = await api.auth.refresh(refreshToken);
      handleAuthResponse(response);
      
      // Update user data
      const user = await api.user.profile();
      setState(prev => ({ ...prev, user }));
    } catch (error) {
      console.error('Token refresh failed:', error);
      logout();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        loginWithTwitter,
        signup,
        logout,
        updateUser,
        refreshAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// HOC for protected routes
export function withAuth<P extends object>(
  Component: React.ComponentType<P>
): React.ComponentType<P> {
  return function AuthenticatedComponent(props: P) {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
      if (!loading && !user) {
        router.push('/auth/login');
      }
    }, [user, loading, router]);

    if (loading) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" />
        </div>
      );
    }

    if (!user) {
      return null;
    }

    return <Component {...props} />;
  };
}

// HOC for admin-only routes
export function withAdmin<P extends object>(
  Component: React.ComponentType<P>
): React.ComponentType<P> {
  return function AdminComponent(props: P) {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
      if (!loading) {
        if (!user) {
          router.push('/auth/login');
        } else if (user.role !== 'admin') {
          router.push('/');
        }
      }
    }, [user, loading, router]);

    if (loading) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" />
        </div>
      );
    }

    if (!user || user.role !== 'admin') {
      return null;
    }

    return <Component {...props} />;
  };
}