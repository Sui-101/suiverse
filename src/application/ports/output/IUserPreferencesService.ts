/**
 * User Preferences Service Interface
 * 
 * Defines the contract for user preferences operations
 */

import { Theme, ViewMode, Language } from '../../domain/entities/UserPreferences';

export interface UserPreferencesDto {
  user_id: number;
  theme: Theme;
  language: Language;
  email_notifications: boolean;
  items_per_page: number;
  default_view: ViewMode;
}

export interface UpdateUserPreferencesDto {
  theme?: Theme;
  language?: Language;
  email_notifications?: boolean;
  items_per_page?: number;
  default_view?: ViewMode;
}

export interface IUserPreferencesService {
  /**
   * Get user preferences from backend
   */
  getUserPreferences(userId: string): Promise<UserPreferencesDto>;

  /**
   * Update user preferences on backend
   */
  updateUserPreferences(userId: string, updates: UpdateUserPreferencesDto): Promise<UserPreferencesDto>;

  /**
   * Reset user preferences to defaults on backend
   */
  resetUserPreferences(userId: string): Promise<UserPreferencesDto>;

  /**
   * Validate preference values before sending to backend
   */
  validatePreferences(preferences: UpdateUserPreferencesDto): { isValid: boolean; errors: string[] };
}