/**
 * Update User Profile Use Case
 * 
 * Handles user profile updates with validation
 */

import { User, UserProfile } from '../../entities/User';
import { IUserRepository } from '../../repositories/IUserRepository';
import { UserId } from '../../value-objects/UserId';

export interface UpdateUserProfileParams {
  userId: string;
  data: Partial<UserProfile>;
}

export interface UpdateUserProfileResult {
  success: boolean;
  user?: User;
  error?: {
    code: 'VALIDATION_ERROR' | 'USER_NOT_FOUND' | 'USER_NOT_ACTIVE' | 'UNKNOWN_ERROR';
    message: string;
    details?: Record<string, string>;
  };
}

export class UpdateUserProfileUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(params: UpdateUserProfileParams): Promise<UpdateUserProfileResult> {
    try {
      // Validate input data
      const validationErrors = this.validateProfileData(params.data);
      if (Object.keys(validationErrors).length > 0) {
        return {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid profile data',
            details: validationErrors
          }
        };
      }

      // Parse user ID
      const userId = UserId.fromString(params.userId);

      // Get user
      const user = await this.userRepository.findById(userId);
      if (!user) {
        return {
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: 'User not found'
          }
        };
      }

      // Check if user is active
      if (!user.isActive) {
        return {
          success: false,
          error: {
            code: 'USER_NOT_ACTIVE',
            message: 'User account is deactivated'
          }
        };
      }

      // Clean and normalize data
      const cleanedData = this.cleanProfileData(params.data);

      // Update profile
      user.updateProfile(cleanedData);

      // Save user
      await this.userRepository.save(user);

      return {
        success: true,
        user
      };
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'UNKNOWN_ERROR',
          message: error instanceof Error ? error.message : 'Failed to update profile'
        }
      };
    }
  }

  private validateProfileData(data: Partial<UserProfile>): Record<string, string> {
    const errors: Record<string, string> = {};

    if (data.displayName !== undefined) {
      if (!data.displayName || data.displayName.trim().length === 0) {
        errors.displayName = 'Display name cannot be empty';
      } else if (data.displayName.length > 100) {
        errors.displayName = 'Display name must be 100 characters or less';
      }
    }

    if (data.bio !== undefined && data.bio.length > 500) {
      errors.bio = 'Bio must be 500 characters or less';
    }

    if (data.socialLinks?.twitter && !this.isValidTwitterUsername(data.socialLinks.twitter)) {
      errors.twitter = 'Invalid Twitter username';
    }

    if (data.socialLinks?.github && !this.isValidGithubUsername(data.socialLinks.github)) {
      errors.github = 'Invalid GitHub username';
    }

    if (data.socialLinks?.website && !this.isValidUrl(data.socialLinks.website)) {
      errors.website = 'Invalid website URL';
    }

    if (data.avatarUrl && !this.isValidUrl(data.avatarUrl)) {
      errors.avatarUrl = 'Invalid avatar URL';
    }

    return errors;
  }

  private cleanProfileData(data: Partial<UserProfile>): Partial<UserProfile> {
    const cleaned: Partial<UserProfile> = {};

    if (data.displayName !== undefined) {
      cleaned.displayName = data.displayName.trim();
    }

    if (data.bio !== undefined) {
      cleaned.bio = data.bio.trim();
    }

    if (data.avatarUrl !== undefined) {
      cleaned.avatarUrl = data.avatarUrl.trim();
    }

    if (data.socialLinks) {
      cleaned.socialLinks = {};

      if (data.socialLinks.twitter !== undefined) {
        cleaned.socialLinks.twitter = data.socialLinks.twitter.replace('@', '').trim();
      }

      if (data.socialLinks.github !== undefined) {
        cleaned.socialLinks.github = data.socialLinks.github.trim();
      }

      if (data.socialLinks.website !== undefined) {
        let website = data.socialLinks.website.trim();
        if (website && !website.startsWith('http')) {
          website = `https://${website}`;
        }
        cleaned.socialLinks.website = website;
      }
    }

    return cleaned;
  }

  private isValidTwitterUsername(username: string): boolean {
    const pattern = /^[A-Za-z0-9_]{1,15}$/;
    return pattern.test(username.replace('@', ''));
  }

  private isValidGithubUsername(username: string): boolean {
    const pattern = /^[a-zA-Z0-9]([a-zA-Z0-9-]){0,38}$/;
    return pattern.test(username);
  }

  private isValidUrl(url: string): boolean {
    try {
      new URL(url.startsWith('http') ? url : `https://${url}`);
      return true;
    } catch {
      return false;
    }
  }
}