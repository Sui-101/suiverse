/**
 * User Preferences Hook
 * 
 * React hook for managing user preferences with the backend API
 */

import { useState, useEffect, useCallback } from 'react';
import { userPreferencesApi } from '@/src/infrastructure/api';
import { 
  DtoUpdateUserPreferencesRequest,
  DtoUpdateUserPreferencesRequestDefaultViewEnum,
  DtoUpdateUserPreferencesRequestThemeEnum,
} from '@/src/infrastructure/api/generated/models';
import { UserPreferences, UpdateUserPreferencesRequest, DEFAULT_USER_PREFERENCES } from '@/types/preferences';

interface UseUserPreferencesResult {
  preferences: UserPreferences | null;
  loading: boolean;
  error: string | null;
  updatePreferences: (updates: Partial<UserPreferences>) => Promise<boolean>;
  resetPreferences: () => Promise<boolean>;
  refetch: () => Promise<void>;
}

export function useUserPreferences(): UseUserPreferencesResult {
  const [preferences, setPreferences] = useState<UserPreferences | null>(DEFAULT_USER_PREFERENCES);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check if user is authenticated by checking for backend JWT
  useEffect(() => {
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      const authToken = localStorage.getItem('authToken');
      setIsAuthenticated(!!authToken);
    }
  }, []);

  // Fetch user preferences
  const fetchPreferences = useCallback(async () => {
    // Check for backend JWT authentication
    let hasBackendJWT = false;
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      const authToken = localStorage.getItem('authToken');
      hasBackendJWT = !!authToken;
    }
    
    // If not authenticated with backend JWT, use defaults
    if (!hasBackendJWT) {
      setLoading(false);
      setPreferences(DEFAULT_USER_PREFERENCES);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      // This will use the backend JWT from localStorage via axios interceptor
      const response = await userPreferencesApi.v1UsersMePreferencesGet();
      
      if (response.data?.data) {
        // Extract preferences from the StandardResponse wrapper
        const prefsData = response.data.data as UserPreferences;
        setPreferences(prefsData);
      } else {
        // Use defaults if no preferences exist
        setPreferences(DEFAULT_USER_PREFERENCES);
      }
    } catch (err: any) {
      // Handle specific error cases
      if (err?.response?.status === 401) {
        // Not authenticated - use defaults
        console.log('User not authenticated, using default preferences');
        setPreferences(DEFAULT_USER_PREFERENCES);
      } else if (err?.response?.status === 404) {
        // Preferences not found - use defaults
        console.log('User preferences not found, using defaults');
        setPreferences(DEFAULT_USER_PREFERENCES);
      } else {
        // Other errors
        const errorMessage = err?.response?.data?.message || err?.message || 'Failed to fetch preferences';
        console.error('Failed to fetch user preferences:', errorMessage);
        setError(errorMessage);
        // Still set defaults as fallback
        setPreferences(DEFAULT_USER_PREFERENCES);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Update user preferences
  const updatePreferences = useCallback(async (updates: Partial<UserPreferences>): Promise<boolean> => {
    // Check for backend JWT authentication
    let hasBackendJWT = false;
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      const authToken = localStorage.getItem('authToken');
      hasBackendJWT = !!authToken;
    }
    
    // Skip if not authenticated with backend JWT
    if (!hasBackendJWT) {
      setError('Not authenticated with backend');
      return false;
    }

    try {
      setError(null);
      
      // Convert our internal types to API types
      const request: DtoUpdateUserPreferencesRequest = {};
      
      if (updates.theme) {
        request.theme = updates.theme as DtoUpdateUserPreferencesRequestThemeEnum;
      }
      if (updates.default_view) {
        request.default_view = updates.default_view as DtoUpdateUserPreferencesRequestDefaultViewEnum;
      }
      if (updates.language !== undefined) {
        request.language = updates.language;
      }
      if (updates.email_notifications !== undefined) {
        request.email_notifications = updates.email_notifications;
      }
      if (updates.items_per_page !== undefined) {
        request.items_per_page = updates.items_per_page;
      }
      
      const response = await userPreferencesApi.v1UsersMePreferencesPatch(request);
      
      if (response.data?.data) {
        // Update local state with new preferences
        const updatedPrefs = response.data.data as UserPreferences;
        setPreferences(updatedPrefs);
        return true;
      } else {
        // If no data returned, merge updates with current preferences
        setPreferences(prev => ({ ...prev, ...updates }));
        return true;
      }
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || err?.message || 'Failed to update preferences';
      console.error('Failed to update user preferences:', errorMessage);
      setError(errorMessage);
      return false;
    }
  }, []);

  // Reset preferences to defaults
  const resetPreferences = useCallback(async (): Promise<boolean> => {
    // Check for backend JWT authentication
    let hasBackendJWT = false;
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      const authToken = localStorage.getItem('authToken');
      hasBackendJWT = !!authToken;
    }
    
    // Skip if not authenticated with backend JWT
    if (!hasBackendJWT) {
      setError('Not authenticated with backend');
      return false;
    }

    try {
      setError(null);
      
      const response = await userPreferencesApi.v1UsersMePreferencesDelete();
      
      if (response.status === 200 || response.status === 204) {
        setPreferences(DEFAULT_USER_PREFERENCES);
        return true;
      } else {
        throw new Error('Failed to reset preferences');
      }
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || err?.message || 'Failed to reset preferences';
      console.error('Failed to reset user preferences:', errorMessage);
      setError(errorMessage);
      return false;
    }
  }, []);

  // Initial fetch
  useEffect(() => {
    fetchPreferences();
  }, [fetchPreferences]);

  return {
    preferences,
    loading,
    error,
    updatePreferences,
    resetPreferences,
    refetch: fetchPreferences,
  };
}

// Specific hooks for individual preference values
export function useThemePreference() {
  const { preferences, updatePreferences, loading } = useUserPreferences();
  const [clientTheme, setClientTheme] = useState<'light' | 'dark' | 'auto'>('auto');
  
  // Load theme from localStorage on client-side only
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedTheme = localStorage.getItem('theme') as 'light' | 'dark' | 'auto';
      if (storedTheme) {
        setClientTheme(storedTheme);
      }
    }
  }, []);
  
  const setTheme = useCallback(async (theme: 'light' | 'dark' | 'auto') => {
    // Update localStorage immediately for responsive UI
    if (typeof window !== 'undefined') {
      localStorage.setItem('theme', theme);
    }
    setClientTheme(theme);
    return updatePreferences({ theme });
  }, [updatePreferences]);

  // Use preferences from server, fallback to client-side stored theme, then default
  const theme = preferences?.theme || (loading ? clientTheme : 'auto');

  return {
    theme,
    setTheme,
    loading,
  };
}

export function useViewPreference() {
  const { preferences, updatePreferences } = useUserPreferences();
  
  const setDefaultView = useCallback(async (default_view: 'list' | 'grid') => {
    return updatePreferences({ default_view });
  }, [updatePreferences]);

  return {
    defaultView: preferences?.default_view || 'list',
    setDefaultView,
  };
}

export function useItemsPerPagePreference() {
  const { preferences, updatePreferences } = useUserPreferences();
  
  const setItemsPerPage = useCallback(async (items_per_page: number) => {
    return updatePreferences({ items_per_page });
  }, [updatePreferences]);

  return {
    itemsPerPage: preferences?.items_per_page || 10,
    setItemsPerPage,
  };
}

export function useNotificationPreferences() {
  const { preferences, updatePreferences } = useUserPreferences();
  
  const setEmailNotifications = useCallback(async (email_notifications: boolean) => {
    return updatePreferences({ email_notifications });
  }, [updatePreferences]);

  return {
    emailNotifications: preferences?.email_notifications ?? true,
    setEmailNotifications,
  };
}