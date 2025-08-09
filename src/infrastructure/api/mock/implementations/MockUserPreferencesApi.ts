/**
 * Mock implementation of UserPreferencesApi
 */

import { AxiosPromise, AxiosRequestConfig } from 'axios';
import {
  UserPreferencesApi,
  UserPreferencesApiInterface,
  UserPreferencesApiV1UsersMePreferencesPatchRequest,
} from '../../generated';
import {
  DtoStandardResponse,
  DtoUpdateUserPreferencesRequest,
} from '../../generated/models';
import { MockApiBase } from '../base/MockApiBase';

export class MockUserPreferencesApi extends MockApiBase implements UserPreferencesApiInterface {
  // Mock storage for user preferences
  private userPreferences: Map<string, any> = new Map();
  private currentUserId = 'user-1'; // Mock current user

  constructor() {
    super();
    // Initialize with default preferences
    this.userPreferences.set(this.currentUserId, {
      user_id: 1,
      theme: 'auto',
      language: 'en',
      email_notifications: true,
      default_view: 'list',
      items_per_page: 10,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
    });
  }

  public async v1UsersMePreferencesGet(
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoStandardResponse> {
    const preferences = this.userPreferences.get(this.currentUserId);

    if (!preferences) {
      // Return default preferences if none exist
      const defaultPrefs = {
        user_id: 1,
        theme: 'auto',
        language: 'en',
        email_notifications: true,
        default_view: 'list',
        items_per_page: 10,
        created_at: this.getCurrentTimestamp(),
        updated_at: this.getCurrentTimestamp(),
      };
      
      this.userPreferences.set(this.currentUserId, defaultPrefs);
      
      const response: DtoStandardResponse = {
        message: 'User preferences retrieved successfully',
        status: 200,
        data: defaultPrefs,
      };

      return this.createMockResponse(response);
    }

    const response: DtoStandardResponse = {
      message: 'User preferences retrieved successfully',
      status: 200,
      data: preferences,
    };

    return this.createMockResponse(response);
  }

  public async v1UsersMePreferencesPatch(
    requestParameters: UserPreferencesApiV1UsersMePreferencesPatchRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoStandardResponse> {
    const currentPrefs = this.userPreferences.get(this.currentUserId) || {};
    const updates = requestParameters.request;

    // Merge updates with current preferences
    const updatedPrefs = {
      ...currentPrefs,
      ...updates,
      updated_at: this.getCurrentTimestamp(),
    };

    this.userPreferences.set(this.currentUserId, updatedPrefs);

    const response: DtoStandardResponse = {
      message: 'User preferences updated successfully',
      status: 200,
      data: updatedPrefs,
    };

    return this.createMockResponse(response);
  }

  public async v1UsersMePreferencesDelete(
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoStandardResponse> {
    // Reset to default preferences
    const defaultPrefs = {
      user_id: 1,
      theme: 'auto',
      language: 'en',
      email_notifications: true,
      default_view: 'list',
      items_per_page: 10,
      created_at: this.getCurrentTimestamp(),
      updated_at: this.getCurrentTimestamp(),
    };

    this.userPreferences.set(this.currentUserId, defaultPrefs);

    const response: DtoStandardResponse = {
      message: 'User preferences reset successfully',
      status: 200,
    };

    return this.createMockResponse(response);
  }
}