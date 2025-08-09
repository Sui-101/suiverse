/**
 * User Preferences Repository Implementation
 * 
 * Manages user preferences using API and local storage caching
 */

import { IUserPreferencesRepository } from '../../domain/repositories/IUserPreferencesRepository';
import { UserPreferences, PreferencesValue } from '../../domain/entities/UserPreferences';
import { UserId } from '../../domain/value-objects/UserId';
import { IUserPreferencesService } from '../../application/ports/output/IUserPreferencesService';

export class UserPreferencesRepository implements IUserPreferencesRepository {
  private readonly STORAGE_KEY = 'user_preferences_cache';
  private readonly CACHE_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes

  constructor(
    private readonly preferencesService: IUserPreferencesService
  ) {}

  public async save(preferences: UserPreferences): Promise<void> {
    try {
      // Convert to legacy format and save to backend
      const legacyFormat = preferences.toLegacyFormat();
      const updates = {
        theme: legacyFormat.theme,
        language: legacyFormat.language,
        email_notifications: legacyFormat.email_notifications,
        push_notifications: legacyFormat.push_notifications,
        items_per_page: legacyFormat.items_per_page,
        default_view: legacyFormat.default_view
      };

      await this.preferencesService.updateUserPreferences(
        preferences.userId.value,
        updates
      );

      // Cache the preferences locally
      this.cachePreferences(preferences);
    } catch (error) {
      throw new Error(`Failed to save user preferences: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  public async findByUserId(userId: UserId): Promise<UserPreferences | null> {
    try {
      // Try cache first
      const cached = this.getCachedPreferences(userId);
      if (cached) {
        return cached;
      }

      // Fetch from backend
      const dto = await this.preferencesService.getUserPreferences(userId.value);
      
      // Convert from legacy format
      const preferences = UserPreferences.fromPersistence({
        userId: userId.value,
        theme: dto.theme,
        language: dto.language,
        emailNotifications: dto.email_notifications,
        pushNotifications: dto.push_notifications,
        itemsPerPage: dto.items_per_page,
        defaultView: dto.default_view,
        createdAt: new Date(),
        updatedAt: new Date()
      });

      // Cache the result
      this.cachePreferences(preferences);
      
      return preferences;
    } catch (error) {
      console.error('Error fetching user preferences:', error);
      return null;
    }
  }

  public async existsByUserId(userId: UserId): Promise<boolean> {
    try {
      const preferences = await this.findByUserId(userId);
      return preferences !== null;
    } catch (error) {
      return false;
    }
  }

  public async delete(userId: UserId): Promise<void> {
    try {
      // Reset to defaults on backend (equivalent to delete)
      await this.preferencesService.resetUserPreferences(userId.value);
      
      // Clear cache
      this.clearCache(userId);
    } catch (error) {
      throw new Error(`Failed to delete user preferences: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  public async getOrCreateDefault(userId: UserId): Promise<UserPreferences> {
    try {
      let preferences = await this.findByUserId(userId);
      
      if (!preferences) {
        // Create default preferences
        preferences = UserPreferences.create(userId);
        await this.save(preferences);
      }
      
      return preferences;
    } catch (error) {
      // Fallback to default preferences if backend fails
      return UserPreferences.create(userId);
    }
  }

  private cachePreferences(preferences: UserPreferences): void {
    if (typeof window === 'undefined') return;

    try {
      const cacheData = {
        preferences: preferences.toPersistence(),
        timestamp: Date.now()
      };
      
      const cacheKey = `${this.STORAGE_KEY}_${preferences.userId.value}`;
      localStorage.setItem(cacheKey, JSON.stringify(cacheData));
    } catch (error) {
      console.warn('Failed to cache preferences:', error);
    }
  }

  private getCachedPreferences(userId: UserId): UserPreferences | null {
    if (typeof window === 'undefined') return null;

    try {
      const cacheKey = `${this.STORAGE_KEY}_${userId.value}`;
      const cached = localStorage.getItem(cacheKey);
      
      if (!cached) return null;

      const cacheData = JSON.parse(cached);
      const isExpired = Date.now() - cacheData.timestamp > this.CACHE_EXPIRY_MS;
      
      if (isExpired) {
        localStorage.removeItem(cacheKey);
        return null;
      }

      return UserPreferences.fromPersistence({
        ...cacheData.preferences,
        createdAt: new Date(cacheData.preferences.createdAt),
        updatedAt: new Date(cacheData.preferences.updatedAt)
      });
    } catch (error) {
      console.warn('Failed to get cached preferences:', error);
      return null;
    }
  }

  private clearCache(userId: UserId): void {
    if (typeof window === 'undefined') return;

    try {
      const cacheKey = `${this.STORAGE_KEY}_${userId.value}`;
      localStorage.removeItem(cacheKey);
    } catch (error) {
      console.warn('Failed to clear preferences cache:', error);
    }
  }
}