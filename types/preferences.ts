/**
 * User Preferences Types
 * 
 * Type definitions for the user preferences system introduced in API v1.1.0
 */

export interface UserPreferences {
  user_id: number;
  theme: 'light' | 'dark' | 'auto';
  language: string;
  email_notifications: boolean;
  items_per_page: number;
  default_view: 'list' | 'grid';
}

export interface UpdateUserPreferencesRequest {
  theme?: 'light' | 'dark' | 'auto';
  language?: string;
  email_notifications?: boolean;
  items_per_page?: number;
  default_view?: 'list' | 'grid';
}

export interface UserPreferencesResponse extends UserPreferences {
  created_at: string;
  updated_at: string;
}

// Default preferences
export const DEFAULT_USER_PREFERENCES: Omit<UserPreferences, 'user_id'> = {
  theme: 'auto',
  language: 'en',
  email_notifications: true,
  items_per_page: 10,
  default_view: 'list',
};

// Validation constraints
export const PREFERENCES_CONSTRAINTS = {
  items_per_page: {
    min: 5,
    max: 100,
  },
  language: {
    minLength: 2,
    maxLength: 5,
  },
} as const;

// Theme options for UI
export const THEME_OPTIONS = [
  { value: 'light', label: 'Light Mode' },
  { value: 'dark', label: 'Dark Mode' },
  { value: 'auto', label: 'System Default' },
] as const;

// View options for UI
export const VIEW_OPTIONS = [
  { value: 'list', label: 'List View' },
  { value: 'grid', label: 'Grid View' },
] as const;

// Items per page options for UI
export const ITEMS_PER_PAGE_OPTIONS = [
  { value: 5, label: '5 items' },
  { value: 10, label: '10 items' },
  { value: 20, label: '20 items' },
  { value: 50, label: '50 items' },
  { value: 100, label: '100 items' },
] as const;