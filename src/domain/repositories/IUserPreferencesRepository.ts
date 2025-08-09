/**
 * User Preferences Repository Interface
 * 
 * Defines the contract for persisting and retrieving user preferences
 */

import { UserPreferences } from '../entities/UserPreferences';
import { UserId } from '../value-objects/UserId';

export interface IUserPreferencesRepository {
  /**
   * Save user preferences
   */
  save(preferences: UserPreferences): Promise<void>;

  /**
   * Find preferences by user ID
   */
  findByUserId(userId: UserId): Promise<UserPreferences | null>;

  /**
   * Check if preferences exist for user
   */
  existsByUserId(userId: UserId): Promise<boolean>;

  /**
   * Delete preferences for user
   */
  delete(userId: UserId): Promise<void>;

  /**
   * Get default preferences for user (creates if not exists)
   */
  getOrCreateDefault(userId: UserId): Promise<UserPreferences>;
}