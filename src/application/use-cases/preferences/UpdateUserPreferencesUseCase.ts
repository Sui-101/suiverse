/**
 * Update User Preferences Use Case
 * 
 * Updates user preferences with validation and domain events
 */

import { UseCase } from '../UseCase';
import { UserPreferences, Theme, ViewMode, Language } from '../../../domain/entities/UserPreferences';
import { IUserPreferencesRepository } from '../../../domain/repositories/IUserPreferencesRepository';
import { UserId } from '../../../domain/value-objects/UserId';
import { ApplicationError } from '../../errors/ApplicationError';

export interface UpdateUserPreferencesRequest {
  userId: string;
  updates: {
    theme?: Theme;
    language?: Language;
    emailNotifications?: boolean;
    pushNotifications?: boolean;
    itemsPerPage?: number;
    defaultView?: ViewMode;
  };
}

export interface UpdateUserPreferencesResponse {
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

export class UpdateUserPreferencesUseCase extends UseCase<UpdateUserPreferencesRequest, UpdateUserPreferencesResponse> {
  constructor(
    private readonly userPreferencesRepository: IUserPreferencesRepository
  ) {
    super();
  }

  public async execute(request: UpdateUserPreferencesRequest): Promise<UpdateUserPreferencesResponse> {
    // Validate input
    this.validateRequest(request);

    try {
      const userId = UserId.fromString(request.userId);
      
      // Get existing preferences or create defaults
      let preferences = await this.userPreferencesRepository.findByUserId(userId);
      if (!preferences) {
        preferences = await this.userPreferencesRepository.getOrCreateDefault(userId);
      }

      // Validate the updates using domain entity
      const validationResult = preferences.validatePreferencesUpdate(request.updates);
      if (validationResult.isInvalid) {
        throw new ApplicationError(
          'INVALID_PREFERENCES',
          'Invalid preference values',
          400,
          { errors: validationResult.errors }
        );
      }

      // Apply updates
      preferences.updateMultiple(request.updates);
      
      // Save the updated preferences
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
        'PREFERENCES_UPDATE_FAILED',
        'Failed to update user preferences',
        500,
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }

  private validateRequest(request: UpdateUserPreferencesRequest): void {
    if (!request.userId) {
      throw new ApplicationError(
        'INVALID_REQUEST',
        'User ID is required',
        400
      );
    }

    if (!request.updates || Object.keys(request.updates).length === 0) {
      throw new ApplicationError(
        'INVALID_REQUEST',
        'At least one preference update is required',
        400
      );
    }

    // Basic type validation
    if (typeof request.userId !== 'string') {
      throw new ApplicationError(
        'INVALID_REQUEST',
        'User ID must be a string',
        400
      );
    }

    if (typeof request.updates !== 'object') {
      throw new ApplicationError(
        'INVALID_REQUEST',
        'Updates must be an object',
        400
      );
    }
  }
}