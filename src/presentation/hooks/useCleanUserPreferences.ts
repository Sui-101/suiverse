/**
 * Clean Architecture User Preferences Hook
 * 
 * Presentation layer hook for user preferences using clean architecture
 */

import { useState, useEffect, useCallback } from 'react';
import { initializeContainer } from '../../infrastructure/di/ServiceConfiguration';
import { GetUserPreferencesUseCase } from '../../application/use-cases/preferences/GetUserPreferencesUseCase';
import { UpdateUserPreferencesUseCase } from '../../application/use-cases/preferences/UpdateUserPreferencesUseCase';
import { ResetUserPreferencesUseCase } from '../../application/use-cases/preferences/ResetUserPreferencesUseCase';
import { Theme, ViewMode, Language } from '../../domain/entities/UserPreferences';
import { useAuthBridge } from './useAuthBridge';

interface CleanUserPreferencesHookReturn {
  preferences: {
    user_id: number;
    theme: Theme;
    language: Language;
    email_notifications: boolean;
    push_notifications: boolean;
    items_per_page: number;
    default_view: ViewMode;
  } | null;
  loading: boolean;
  error: string | null;
  updatePreferences: (updates: {
    theme?: Theme;
    language?: Language;
    email_notifications?: boolean;
    push_notifications?: boolean;
    items_per_page?: number;
    default_view?: ViewMode;
  }) => Promise<boolean>;
  resetPreferences: () => Promise<boolean>;
  refetch: () => Promise<void>;
}

export function useCleanUserPreferences(): CleanUserPreferencesHookReturn {
  const { auth } = useAuthBridge();
  const [preferences, setPreferences] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Get dependencies from DI container
  const container = initializeContainer();
  const getPreferencesUseCase = container.resolve<GetUserPreferencesUseCase>('GetUserPreferencesUseCase');
  const updatePreferencesUseCase = container.resolve<UpdateUserPreferencesUseCase>('UpdateUserPreferencesUseCase');
  const resetPreferencesUseCase = container.resolve<ResetUserPreferencesUseCase>('ResetUserPreferencesUseCase');

  // Fetch preferences
  const fetchPreferences = useCallback(async () => {
    if (!auth?.user?.id) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await getPreferencesUseCase.execute({
        userId: auth.user.id.toString()
      });

      // Convert to legacy format for compatibility
      setPreferences({
        user_id: parseInt(response.preferences.userId),
        theme: response.preferences.theme,
        language: response.preferences.language,
        email_notifications: response.preferences.emailNotifications,
        push_notifications: response.preferences.pushNotifications,
        items_per_page: response.preferences.itemsPerPage,
        default_view: response.preferences.defaultView
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.error('Failed to fetch user preferences:', errorMessage);
      setError(errorMessage);

      // Set default preferences as fallback
      setPreferences({
        user_id: auth.user.id,
        theme: 'auto' as Theme,
        language: 'en' as Language,
        email_notifications: true,
        push_notifications: true,
        items_per_page: 10,
        default_view: 'list' as ViewMode
      });
    } finally {
      setLoading(false);
    }
  }, [auth?.user?.id, getPreferencesUseCase]);

  // Update preferences
  const updatePreferences = useCallback(async (updates: {
    theme?: Theme;
    language?: Language;
    email_notifications?: boolean;
    push_notifications?: boolean;
    items_per_page?: number;
    default_view?: ViewMode;
  }): Promise<boolean> => {
    if (!auth?.user?.id) {
      return false;
    }

    try {
      setError(null);
      console.log('Updating user preferences:', updates);

      // Convert legacy format to clean architecture format
      const cleanUpdates = {
        theme: updates.theme,
        language: updates.language,
        emailNotifications: updates.email_notifications,
        pushNotifications: updates.push_notifications,
        itemsPerPage: updates.items_per_page,
        defaultView: updates.default_view
      };

      // Remove undefined values
      const filteredUpdates = Object.fromEntries(
        Object.entries(cleanUpdates).filter(([_, value]) => value !== undefined)
      );

      const response = await updatePreferencesUseCase.execute({
        userId: auth.user.id.toString(),
        updates: filteredUpdates
      });

      if (response.success) {
        // Update local state with response
        setPreferences({
          user_id: parseInt(response.preferences.userId),
          theme: response.preferences.theme,
          language: response.preferences.language,
          email_notifications: response.preferences.emailNotifications,
          push_notifications: response.preferences.pushNotifications,
          items_per_page: response.preferences.itemsPerPage,
          default_view: response.preferences.defaultView
        });
        return true;
      }

      return false;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.error('Failed to update user preferences:', errorMessage);
      setError(errorMessage);
      return false;
    }
  }, [auth?.user?.id, updatePreferencesUseCase]);

  // Reset preferences
  const resetPreferences = useCallback(async (): Promise<boolean> => {
    if (!auth?.user?.id) {
      return false;
    }

    try {
      setError(null);

      const response = await resetPreferencesUseCase.execute({
        userId: auth.user.id.toString()
      });

      if (response.success) {
        setPreferences({
          user_id: parseInt(response.preferences.userId),
          theme: response.preferences.theme,
          language: response.preferences.language,
          email_notifications: response.preferences.emailNotifications,
          push_notifications: response.preferences.pushNotifications,
          items_per_page: response.preferences.itemsPerPage,
          default_view: response.preferences.defaultView
        });
        return true;
      }

      return false;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.error('Failed to reset user preferences:', errorMessage);
      setError(errorMessage);
      return false;
    }
  }, [auth?.user?.id, resetPreferencesUseCase]);

  // Initial fetch
  useEffect(() => {
    if (auth?.user?.id) {
      fetchPreferences();
    } else {
      setLoading(false);
      setPreferences(null);
    }
  }, [auth?.user?.id, fetchPreferences]);

  return {
    preferences,
    loading,
    error,
    updatePreferences,
    resetPreferences,
    refetch: fetchPreferences
  };
}