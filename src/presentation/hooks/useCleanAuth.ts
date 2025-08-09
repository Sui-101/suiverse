/**
 * Clean Architecture Auth Hook
 * 
 * Presentation layer hook that integrates legacy useAuth with clean architecture
 */

import { useState, useEffect, useCallback } from 'react';
import { initializeContainer } from '../../infrastructure/di/ServiceConfiguration';
import { AuthenticateUserUseCase } from '../../application/use-cases/auth/AuthenticateUserUseCase';
import { AuthSession } from '../../domain/entities/AuthSession';
import { UserId } from '../../domain/value-objects/UserId';
import { IAuthSessionRepository } from '../../domain/repositories/IAuthSessionRepository';
import { authApi, usersApi } from '../../infrastructure/api';
import { EnvironmentConfig } from '../../infrastructure/config/EnvironmentConfig';

// Legacy compatibility types
export interface LegacyUserInfo {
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

// For backwards compatibility
export type UserInfo = LegacyUserInfo;

interface LegacyAuthState {
  user?: LegacyUserInfo;
  accessToken?: string;
  refreshToken?: string;
}

interface CleanAuthHookReturn {
  auth: LegacyAuthState | null;
  setAuth: (state: LegacyAuthState | null) => void;
  clearAuth: () => void;
  login: (email: string, password: string) => Promise<void>;
  signup: (username: string, email: string, password: string) => Promise<void>;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export function useCleanAuth(): CleanAuthHookReturn {
  const [authSession, setAuthSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Get dependencies from DI container - memoize to prevent recreation
  const [dependencies] = useState(() => {
    const container = initializeContainer();
    return {
      authSessionRepository: container.resolve<IAuthSessionRepository>('IAuthSessionRepository'),
      authenticateUseCase: container.resolve<AuthenticateUserUseCase>('AuthenticateUserUseCase')
    };
  });

  // Initialize auth from storage
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        if (typeof window === 'undefined') {
          setIsLoading(false);
          return;
        }

        // Try to load existing session from storage (browser only)
        let accessToken: string | null = null;
        let refreshToken: string | null = null;
        
        if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
          accessToken = localStorage.getItem('authToken');
          refreshToken = localStorage.getItem('refreshToken');
        }

        if (accessToken && refreshToken) {
          // Find existing session
          const existingSession = await dependencies.authSessionRepository.findByAccessToken(accessToken);
          
          if (existingSession && existingSession.isAuthenticated()) {
            setAuthSession(existingSession);
          } else if (existingSession && existingSession.needsRefresh()) {
            // Try to refresh if needed
            try {
              const result = await dependencies.authenticateUseCase.execute({
                accessToken,
                refreshToken
              });
              
              // Create new session from refreshed tokens
              const newSession = AuthSession.create(
                result.session.accessToken,
                result.session.refreshToken,
                result.session.user
              );
              
              await dependencies.authSessionRepository.save(newSession);
              setAuthSession(newSession);
            } catch (error) {
              console.error('Failed to refresh session:', error);
              await dependencies.authSessionRepository.cleanupExpiredSessions();
            }
          } else {
            // Clean up invalid session
            await dependencies.authSessionRepository.cleanupExpiredSessions();
          }
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []); // Empty dependency array to run only once

  // Convert AuthSession to legacy format
  const toLegacyAuthState = useCallback((session: AuthSession | null): LegacyAuthState | null => {
    if (!session) return null;

    const legacy = session.toLegacyAuthState();
    return {
      user: {
        id: legacy.user.id,
        username: legacy.user.username,
        email: legacy.user.email,
        profile: legacy.user.profileImage || null,
        role: legacy.user.role,
        provider: legacy.user.provider,
        created_at: legacy.user.createdAt,
        twitter_username: legacy.user.twitterUsername,
        wallet_address: legacy.user.walletAddress,
        bio: legacy.user.bio
      },
      accessToken: legacy.accessToken,
      refreshToken: legacy.refreshToken
    };
  }, []);

  // Set auth function - converts legacy format to clean architecture
  const setAuth = useCallback(async (state: LegacyAuthState | null) => {
    if (!state) {
      setAuthSession(null);
      await dependencies.authSessionRepository.cleanupExpiredSessions();
      return;
    }

    if (state.accessToken && state.refreshToken && state.user) {
      try {
        // Create UserProfile from legacy user
        const userProfile = {
          id: state.user.id,
          username: state.user.username,
          email: state.user.email,
          role: state.user.role,
          provider: state.user.provider,
          createdAt: state.user.created_at,
          twitterUsername: state.user.twitter_username,
          walletAddress: state.user.wallet_address,
          bio: state.user.bio,
          profileImage: state.user.profile
        };

        // Create and save new session
        const newSession = AuthSession.create(
          state.accessToken,
          state.refreshToken,
          userProfile
        );

        await dependencies.authSessionRepository.save(newSession);
        setAuthSession(newSession);
      } catch (error) {
        console.error('Error setting auth state:', error);
      }
    }
  }, [dependencies.authSessionRepository]);

  // Clear auth function
  const clearAuth = useCallback(async () => {
    console.log('=== Clearing authentication ===');
    if (authSession) {
      await dependencies.authSessionRepository.remove(authSession);
    }
    setAuthSession(null);
    // Clear tokens from localStorage
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      localStorage.removeItem('authToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('auth_user');
    }
    // Also clear NextAuth session if needed
    try {
      const { signOut } = await import('next-auth/react');
      await signOut({ redirect: false });
    } catch (error) {
      console.error('Error signing out from NextAuth:', error);
    }
  }, [authSession, dependencies.authSessionRepository]);

  // Helper function to generate simple mock JWT tokens
  const generateMockJWT = (payload: any, type: 'access' | 'refresh'): string => {
    // Simple JWT format without complex encoding
    const header = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9'; // Static header for "{"alg":"HS256","typ":"JWT"}"
    const simplePayload = btoa(JSON.stringify({
      sub: payload.sub,
      email: payload.email,
      username: payload.username,
      role: payload.role,
      type,
      iat: Math.floor(Date.now() / 1000)
    })).replace(/[+/=]/g, '');
    const signature = 'mock-signature'; // Static signature for development

    return `${header}.${simplePayload}.${signature}`;
  };

  // Helper function to sync user profile from /v1/users/me
  const syncUserProfile = useCallback(async (accessToken: string, refreshToken: string, initialUserData: any) => {
    try {
      console.log('Syncing user profile from /v1/users/me...');
      
      // Set the auth token in localStorage temporarily for the API call (browser only)
      let previousToken: string | null = null;
      if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
        previousToken = localStorage.getItem('authToken');
        localStorage.setItem('authToken', accessToken);
      }
      
      const response = await usersApi.v1UsersMeGet();
      
      // Restore previous token or keep the new one (browser only)
      if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
        if (!previousToken) {
          localStorage.setItem('authToken', accessToken);
        }
      }
      
      if (response.data?.success && response.data?.data) {
        const profileData = response.data.data;
        console.log('User profile synced successfully:', profileData);
        
        // Merge the profile data with initial user data
        const mergedUserProfile = {
          id: profileData.id || initialUserData.id || 0,
          username: profileData.username || initialUserData.username || '',
          email: initialUserData.email || '', // Email might not be in profile response
          role: initialUserData.role || 'member',
          provider: initialUserData.provider || 'email',
          createdAt: profileData.created_at || initialUserData.created_at || new Date().toISOString(),
          twitterUsername: profileData.twitter_username || initialUserData.twitter_username,
          walletAddress: initialUserData.wallet_address,
          bio: profileData.bio || initialUserData.bio,
          profileImage: initialUserData.profile_image,
          // Additional profile fields
          displayName: profileData.display_name,
          firstName: profileData.first_name,
          lastName: profileData.last_name,
          location: profileData.location,
          website: profileData.website,
          followersCount: profileData.followers_count,
          followingCount: profileData.following_count,
          articlesCount: profileData.articles_count,
          projectsCount: profileData.projects_count,
          reputationScore: profileData.reputation_score,
          activityScore: profileData.activity_score,
          lastActiveAt: profileData.last_active_at
        };
        
        // Create and save session with synced profile
        const newSession = AuthSession.create(accessToken, refreshToken, mergedUserProfile);
        await dependencies.authSessionRepository.save(newSession);
        setAuthSession(newSession);
        
        return mergedUserProfile;
      } else {
        console.warn('Failed to sync user profile, using initial data');
        // Fall back to using initial user data
        const newSession = AuthSession.create(accessToken, refreshToken, initialUserData);
        await dependencies.authSessionRepository.save(newSession);
        setAuthSession(newSession);
        
        return initialUserData;
      }
    } catch (error) {
      console.error('Error syncing user profile:', error);
      // Fall back to using initial user data
      const newSession = AuthSession.create(accessToken, refreshToken, initialUserData);
      await dependencies.authSessionRepository.save(newSession);
      setAuthSession(newSession);
      
      return initialUserData;
    }
  }, [dependencies.authSessionRepository]);

  // Login function with environment-based behavior
  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const environmentConfig = EnvironmentConfig.getInstance();
      const shouldUseMockData = environmentConfig.shouldUseMockData();

      if (shouldUseMockData) {
        // Mock authentication for development
        if (email === 'admin@suiverse.org' && password === 'qwer12#$') {
          // Create mock user data with UUID
          const mockUserId = UserId.generate();
          const mockUser = {
            id: mockUserId.value,
            username: 'admin',
            email: 'admin@suiverse.org',
            role: 'admin',
            provider: 'email',
            createdAt: new Date().toISOString(),
            twitterUsername: undefined,
            walletAddress: undefined,
            bio: 'Administrator account',
            profileImage: null
          };

          // Generate mock JWT tokens
          const tokenPayload = {
            sub: mockUser.id,
            email: mockUser.email,
            username: mockUser.username,
            role: mockUser.role
          };
          const accessToken = generateMockJWT(tokenPayload, 'access');
          const refreshToken = generateMockJWT(tokenPayload, 'refresh');

          // Store tokens in localStorage
          if (typeof window !== 'undefined') {
            localStorage.setItem('authToken', accessToken);
            localStorage.setItem('refreshToken', refreshToken);
          }

          // Create and save session (no need to sync profile for mock user)
          const newSession = AuthSession.create(accessToken, refreshToken, mockUser);
          await dependencies.authSessionRepository.save(newSession);
          setAuthSession(newSession);
        } else {
          throw new Error('Invalid email or password');
        }
      } else {
        // Real API authentication
        const response = await authApi.v1AuthLoginPost({
          request: {
            email,
            password
          }
        });

        if (response.data?.success && response.data?.data) {
          const authData = response.data.data;
          
          // Note: Backend allows login even if email is not verified
          // We'll let the backend handle verification requirements
          
          const accessToken = authData.access_token || '';
          const refreshToken = authData.refresh_token || '';
          
          // Convert API user response to our format
          const userProfile = {
            id: authData.user?.id || 0,
            username: authData.user?.username || '',
            email: authData.user?.email || email,
            role: authData.user?.role || 'member',
            provider: authData.user?.provider || 'email',
            createdAt: authData.user?.created_at || new Date().toISOString(),
            twitterUsername: authData.user?.twitter_username,
            walletAddress: authData.user?.wallet_address,
            bio: authData.user?.bio,
            profileImage: authData.user?.profile_image
          };

          // Store tokens in localStorage
          if (typeof window !== 'undefined') {
            localStorage.setItem('authToken', accessToken);
            localStorage.setItem('refreshToken', refreshToken);
          }

          // Sync user profile from /v1/users/me
          await syncUserProfile(accessToken, refreshToken, userProfile);
        } else {
          // Handle API error response format
          const errorMessage = response.data?.error?.message || response.data?.message || 'Login failed';
          throw new Error(errorMessage);
        }
      }
    } catch (error: any) {
      // Handle error response format { success: false, error: { message: "..." } }
      if (error.response?.data?.error?.message) {
        throw new Error(error.response.data.error.message);
      } else if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      } else if (error.response?.status === 400 && error.response?.data) {
        // Handle 400 errors with custom format
        const data = error.response.data;
        if (typeof data === 'string') {
          throw new Error(data);
        } else if (data.error) {
          throw new Error(data.error.message || data.error || 'Bad request');
        }
        throw new Error('Invalid request. Please check your credentials.');
      } else if (error.message && !error.message.includes('Request failed with status code')) {
        throw error;
      } else {
        throw new Error('Login failed. Please check your credentials.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [dependencies.authSessionRepository]);

  // Signup function with environment-based behavior
  const signup = useCallback(async (username: string, email: string, password: string) => {
    setIsLoading(true);
    try {
      const environmentConfig = EnvironmentConfig.getInstance();
      const shouldUseMockData = environmentConfig.shouldUseMockData();

      if (shouldUseMockData) {
        // Mock user creation for development
        const mockUserId = UserId.generate();
        const mockUser = {
          id: mockUserId.value,
          username,
          email,
          role: 'member',
          provider: 'email',
          createdAt: new Date().toISOString(),
          twitterUsername: undefined,
          walletAddress: undefined,
          bio: undefined,
          profileImage: null
        };

        // Generate mock JWT tokens
        const tokenPayload = {
          sub: mockUser.id,
          email: mockUser.email,
          username: mockUser.username,
          role: mockUser.role
        };
        const accessToken = generateMockJWT(tokenPayload, 'access');
        const refreshToken = generateMockJWT(tokenPayload, 'refresh');

        // Store tokens in localStorage
        if (typeof window !== 'undefined') {
          localStorage.setItem('authToken', accessToken);
          localStorage.setItem('refreshToken', refreshToken);
        }

        // Create and save session
        const newSession = AuthSession.create(accessToken, refreshToken, mockUser);
        await dependencies.authSessionRepository.save(newSession);
        setAuthSession(newSession);
      } else {
        // Real API registration
        const response = await authApi.v1AuthRegisterPost({
          request: {
            username,
            email,
            password
          }
        });

        if (response.data?.success) {
          // Registration successful - user needs to verify email
          // Don't automatically login - throw success message to inform user
          throw new Error('SIGNUP_SUCCESS:Please check your email to verify your account');
        } else {
          // Handle API error response format
          const errorMessage = response.data?.error?.message || response.data?.message || 'Registration failed';
          throw new Error(errorMessage);
        }
      }
    } catch (error: any) {
      // Handle error response format { success: false, error: { message: "..." } }
      if (error.response?.data?.error?.message) {
        throw new Error(error.response.data.error.message);
      } else if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      } else if (error.response?.status === 400 && error.response?.data) {
        // Handle 400 errors with custom format
        const data = error.response.data;
        if (typeof data === 'string') {
          throw new Error(data);
        } else if (data.error) {
          throw new Error(data.error.message || data.error || 'Bad request');
        }
        throw new Error('Invalid request. Please check your information.');
      } else if (error.message && !error.message.includes('Request failed with status code')) {
        throw error;
      } else {
        throw new Error('Registration failed. Please check your information.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [dependencies.authSessionRepository, login]);

  // Computed values
  const isAuthenticated = authSession?.isAuthenticated() ?? false;
  const legacyAuthState = toLegacyAuthState(authSession);

  return {
    auth: legacyAuthState,
    setAuth,
    clearAuth,
    login,
    signup,
    isAuthenticated,
    isLoading
  };
}