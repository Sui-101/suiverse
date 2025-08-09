/**
 * Get User Preferences Use Case
 * 
 * Retrieves user preferences with fallback to defaults
 */

import { UseCase } from '../UseCase';
import { UserPreferences, Theme, ViewMode, Language } from '../../../domain/entities/UserPreferences';
import { IUserPreferencesRepository } from '../../../domain/repositories/IUserPreferencesRepository';
import { UserId } from '../../../domain/value-objects/UserId';
import { ApplicationError } from '../../errors/ApplicationError';

export interface GetUserPreferencesRequest {
  userId: string;
}

export interface GetUserPreferencesResponse {
  preferences: {
    userId: string;
    theme: Theme;
    language: Language;
    emailNotifications: boolean;
    pushNotifications: boolean;
    itemsPerPage: number;
    defaultView: ViewMode;
    createdAt: Date;
    updatedAt: Date;
  };
}

export class GetUserPreferencesUseCase extends UseCase<GetUserPreferencesRequest, GetUserPreferencesResponse> {
  constructor(
    private readonly userPreferencesRepository: IUserPreferencesRepository
  ) {
    super();
  }

  public async execute(request: GetUserPreferencesRequest): Promise<GetUserPreferencesResponse> {
    // Validate input
    this.validateRequest(request);

    try {
      const userId = UserId.fromString(request.userId);
      
      // Get or create default preferences
      const preferences = await this.userPreferencesRepository.getOrCreateDefault(userId);
      
      return {
        preferences: {
          userId: preferences.userId.value,
          theme: preferences.preferences.theme,
          language: preferences.preferences.language,
          emailNotifications: preferences.preferences.emailNotifications,
          pushNotifications: preferences.preferences.pushNotifications,
          itemsPerPage: preferences.preferences.itemsPerPage,
          defaultView: preferences.preferences.defaultView,
          createdAt: preferences.createdAt,
          updatedAt: preferences.updatedAt
        }
      };
    } catch (error) {
      if (error instanceof ApplicationError) {
        throw error;
      }
      
      throw new ApplicationError(
        'PREFERENCES_FETCH_FAILED',
        'Failed to fetch user preferences',
        500,
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }

  private validateRequest(request: GetUserPreferencesRequest): void {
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