/**
 * Reset User Preferences Use Case
 * 
 * Resets user preferences to default values
 */

import { UseCase } from '../UseCase';
import { UserPreferences, Theme, ViewMode, Language } from '../../../domain/entities/UserPreferences';
import { IUserPreferencesRepository } from '../../../domain/repositories/IUserPreferencesRepository';
import { UserId } from '../../../domain/value-objects/UserId';
import { ApplicationError } from '../../errors/ApplicationError';

export interface ResetUserPreferencesRequest {
  userId: string;
}

export interface ResetUserPreferencesResponse {
  preferences: {
    userId: string;
    theme: Theme;
    language: Language;
    emailNotifications: boolean;
    pushNotifications: boolean;
    itemsPerPage: number;
    defaultView: ViewMode;
    updatedAt: Date;
  };
  success: boolean;
}

export class ResetUserPreferencesUseCase extends UseCase<ResetUserPreferencesRequest, ResetUserPreferencesResponse> {
  constructor(
    private readonly userPreferencesRepository: IUserPreferencesRepository
  ) {
    super();
  }

  public async execute(request: ResetUserPreferencesRequest): Promise<ResetUserPreferencesResponse> {
    // Validate input
    this.validateRequest(request);

    try {
      const userId = UserId.fromString(request.userId);
      
      // Get existing preferences or create new ones
      let preferences = await this.userPreferencesRepository.findByUserId(userId);
      if (!preferences) {
        preferences = UserPreferences.create(userId);
      } else {
        // Reset to defaults
        preferences.resetToDefaults();
      }
      
      // Save the reset preferences
      await this.userPreferencesRepository.save(preferences);
      
      return {
        preferences: {
          userId: preferences.userId.value,
          theme: preferences.preferences.theme,
          language: preferences.preferences.language,
          emailNotifications: preferences.preferences.emailNotifications,
          pushNotifications: preferences.preferences.pushNotifications,
          itemsPerPage: preferences.preferences.itemsPerPage,
          defaultView: preferences.preferences.defaultView,
          updatedAt: preferences.updatedAt
        },
        success: true
      };
    } catch (error) {
      if (error instanceof ApplicationError) {
        throw error;
      }
      
      throw new ApplicationError(
        'PREFERENCES_RESET_FAILED',
        'Failed to reset user preferences',
        500,
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }

  private validateRequest(request: ResetUserPreferencesRequest): void {
    if (!request.userId) {
      throw new ApplicationError(
        'INVALID_REQUEST',
        'User ID is required',
        400
      );
    }

    if (typeof request.userId !== 'string') {
      throw new ApplicationError(
        'INVALID_REQUEST',
        'User ID must be a string',
        400
      );
    }
  }
}