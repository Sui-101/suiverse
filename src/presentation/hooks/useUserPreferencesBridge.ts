/**
 * User Preferences Bridge Hook
 * 
 * Migration bridge that provides backward compatibility for legacy useUserPreferences
 * while using clean architecture internally
 */

import { useCallback, useState, useEffect } from 'react';
import { useCleanUserPreferences } from './useCleanUserPreferences';
import { Theme, ViewMode, Language } from '../../domain/entities/UserPreferences';

// Legacy compatibility types (from original types/preferences.ts)
export interface UserPreferences {
  user_id: number;
  theme: 'light' | 'dark' | 'auto';
  language: string;
  email_notifications: boolean;
  push_notifications: boolean;
  items_per_page: number;
  default_view: 'list' | 'grid';
}

export interface UpdateUserPreferencesRequest {
  theme?: 'light' | 'dark' | 'auto';
  language?: string;
  email_notifications?: boolean;
  push_notifications?: boolean;
  items_per_page?: number;
  default_view?: 'list' | 'grid';
}

interface UseUserPreferencesResult {
  preferences: UserPreferences | null;
  loading: boolean;
  error: string | null;
  updatePreferences: (updates: UpdateUserPreferencesRequest) => Promise<boolean>;
  resetPreferences: () => Promise<boolean>;
  refetch: () => Promise<void>;
}

/**
 * Bridge hook that maintains legacy API while using clean architecture internally
 * This can be used as a drop-in replacement for the old useUserPreferences hook
 */
export function useUserPreferencesBridge(): UseUserPreferencesResult {
  const cleanPreferences = useCleanUserPreferences();

  return {
    preferences: cleanPreferences.preferences,
    loading: cleanPreferences.loading,
    error: cleanPreferences.error,
    updatePreferences: cleanPreferences.updatePreferences,
    resetPreferences: cleanPreferences.resetPreferences,
    refetch: cleanPreferences.refetch
  };
}

// Specific hooks for individual preference values (legacy compatibility)
export function useThemePreference() {
  const { preferences, updatePreferences, loading } = useUserPreferencesBridge();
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
  const { preferences, updatePreferences } = useUserPreferencesBridge();
  
  const setDefaultView = useCallback(async (default_view: 'list' | 'grid') => {
    return updatePreferences({ default_view });
  }, [updatePreferences]);

  return {
    defaultView: preferences?.default_view || 'list',
    setDefaultView,
  };
}

export function useItemsPerPagePreference() {
  const { preferences, updatePreferences } = useUserPreferencesBridge();
  
  const setItemsPerPage = useCallback(async (items_per_page: number) => {
    return updatePreferences({ items_per_page });
  }, [updatePreferences]);

  return {
    itemsPerPage: preferences?.items_per_page || 10,
    setItemsPerPage,
  };
}

export function useNotificationPreferences() {
  const { preferences, updatePreferences } = useUserPreferencesBridge();
  
  const setEmailNotifications = useCallback(async (email_notifications: boolean) => {
    return updatePreferences({ email_notifications });
  }, [updatePreferences]);

  const setPushNotifications = useCallback(async (push_notifications: boolean) => {
    return updatePreferences({ push_notifications });
  }, [updatePreferences]);

  return {
    emailNotifications: preferences?.email_notifications ?? true,
    pushNotifications: preferences?.push_notifications ?? true,
    setEmailNotifications,
    setPushNotifications,
  };
}