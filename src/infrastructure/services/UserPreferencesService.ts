/**
 * User Preferences Service Implementation
 * 
 * Handles user preferences operations with the backend API
 */

import { IUserPreferencesService, UserPreferencesDto, UpdateUserPreferencesDto } from '../../application/ports/output/IUserPreferencesService';
import { Theme, ViewMode, Language } from '../../domain/entities/UserPreferences';
import { userPreferencesApi } from '../api';
import { DtoUpdateUserPreferencesRequest, DtoUpdateUserPreferencesRequestThemeEnum, DtoUpdateUserPreferencesRequestDefaultViewEnum } from '../api/generated/models';

export class UserPreferencesService implements IUserPreferencesService {
  constructor() {}

  public async getUserPreferences(userId: string): Promise<UserPreferencesDto> {
    try {
      const response = await userPreferencesApi.v1UsersMePreferencesGet();

      if (!response.data.success || !response.data.data) {
        throw new Error('Failed to fetch user preferences');
      }

      // Since API returns generic object in StandardResponse, we need to handle it
      const prefs = response.data.data as {
        user_id: number;
        theme: string;
        language: string;
        email_notifications: boolean;
        items_per_page: number;
        default_view: string;
      };
      
      return {
        user_id: prefs.user_id || parseInt(userId),
        theme: (prefs.theme as Theme) || 'auto',
        language: (prefs.language as Language) || 'en',
        email_notifications: prefs.email_notifications ?? true,
        items_per_page: prefs.items_per_page || 10,
        default_view: (prefs.default_view as ViewMode) || 'list'
      };
    } catch (error) {
      // Fallback to defaults if API fails
      return {
        user_id: parseInt(userId),
        theme: 'auto',
        language: 'en',
        email_notifications: true,
        items_per_page: 10,
        default_view: 'list'
      };
    }
  }

  public async updateUserPreferences(userId: string, updates: UpdateUserPreferencesDto): Promise<UserPreferencesDto> {
    try {
      // Validate before sending
      const validation = this.validatePreferences(updates);
      if (!validation.isValid) {
        throw new Error(`Invalid preferences: ${validation.errors.join(', ')}`);
      }

      // Convert to API request format
      const request: DtoUpdateUserPreferencesRequest = {};
      
      if (updates.theme !== undefined) {
        request.theme = updates.theme as DtoUpdateUserPreferencesRequestThemeEnum;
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
      if (updates.default_view !== undefined) {
        request.default_view = updates.default_view as DtoUpdateUserPreferencesRequestDefaultViewEnum;
      }

      const response = await userPreferencesApi.v1UsersMePreferencesPatch(request);

      if (!response.data.success || !response.data.data) {
        throw new Error('Failed to update user preferences');
      }

      // Since API returns generic object in StandardResponse, we need to handle it
      const prefs = response.data.data as {
        user_id: number;
        theme: string;
        language: string;
        email_notifications: boolean;
        items_per_page: number;
        default_view: string;
      };
      
      return {
        user_id: prefs.user_id || parseInt(userId),
        theme: (prefs.theme as Theme) || 'auto',
        language: (prefs.language as Language) || 'en',
        email_notifications: prefs.email_notifications ?? true,
        items_per_page: prefs.items_per_page || 10,
        default_view: (prefs.default_view as ViewMode) || 'list'
      };
    } catch (error) {
      throw new Error(`Preferences update failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  public async resetUserPreferences(userId: string): Promise<UserPreferencesDto> {
    try {
      const response = await userPreferencesApi.v1UsersMePreferencesDelete();

      if (!response.data.success || !response.data.data) {
        throw new Error('Failed to reset user preferences');
      }

      // Since API returns generic object in StandardResponse, we need to handle it
      const prefs = response.data.data as {
        user_id: number;
        theme: string;
        language: string;
        email_notifications: boolean;
        items_per_page: number;
        default_view: string;
      };
      
      return {
        user_id: prefs.user_id || parseInt(userId),
        theme: (prefs.theme as Theme) || 'auto',
        language: (prefs.language as Language) || 'en',
        email_notifications: prefs.email_notifications ?? true,
        items_per_page: prefs.items_per_page || 10,
        default_view: (prefs.default_view as ViewMode) || 'list'
      };
    } catch (error) {
      throw new Error(`Preferences reset failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  public validatePreferences(preferences: UpdateUserPreferencesDto): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (preferences.theme && !['light', 'dark', 'auto'].includes(preferences.theme)) {
      errors.push('Invalid theme value. Must be light, dark, or auto.');
    }

    if (preferences.default_view && !['list', 'grid'].includes(preferences.default_view)) {
      errors.push('Invalid view mode. Must be list or grid.');
    }

    if (preferences.items_per_page !== undefined) {
      if (preferences.items_per_page < 5 || preferences.items_per_page > 100) {
        errors.push('Items per page must be between 5 and 100.');
      }
    }

    if (preferences.language && (preferences.language.length < 2 || preferences.language.length > 5)) {
      errors.push('Language code must be between 2 and 5 characters.');
    }

    if (preferences.email_notifications !== undefined && typeof preferences.email_notifications !== 'boolean') {
      errors.push('Email notifications must be a boolean value.');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}