/**
 * Auth Session Repository Implementation
 * 
 * Manages auth sessions using browser storage
 */

import { IAuthSessionRepository } from '../../domain/repositories/IAuthSessionRepository';
import { AuthSession } from '../../domain/entities/AuthSession';
import { UserId } from '../../domain/value-objects/UserId';
import Cookies from 'js-cookie';

export class AuthSessionRepository implements IAuthSessionRepository {
  private readonly STORAGE_KEYS = {
    ACCESS_TOKEN: 'authToken',
    REFRESH_TOKEN: 'refreshToken',
    USER_DATA: 'auth_user',
    LAST_SYNC: 'auth_last_sync',
    BACKEND_SESSION_VALID: 'backend_session_valid'
  } as const;

  public async save(session: AuthSession): Promise<void> {
    if (typeof window === 'undefined') return;

    try {
      const persistenceData = session.toPersistence();
      
      // Store in localStorage
      localStorage.setItem(this.STORAGE_KEYS.ACCESS_TOKEN, persistenceData.accessToken);
      localStorage.setItem(this.STORAGE_KEYS.REFRESH_TOKEN, persistenceData.refreshToken);
      localStorage.setItem(this.STORAGE_KEYS.USER_DATA, JSON.stringify(persistenceData.userProfile));
      localStorage.setItem(this.STORAGE_KEYS.LAST_SYNC, Date.now().toString());
      localStorage.setItem(this.STORAGE_KEYS.BACKEND_SESSION_VALID, 'true');

      // Store in cookies for HTTP requests
      Cookies.set('authToken', persistenceData.accessToken, {
        sameSite: 'lax',
        expires: 7 // 7 days
      });

      Cookies.set('refreshToken', persistenceData.refreshToken, {
        sameSite: 'lax',
        expires: 30 // 30 days
      });
    } catch (error) {
      throw new Error(`Failed to save auth session: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  public async findByUserId(userId: UserId): Promise<AuthSession | null> {
    if (typeof window === 'undefined') return null;

    try {
      const accessToken = localStorage.getItem(this.STORAGE_KEYS.ACCESS_TOKEN);
      const refreshToken = localStorage.getItem(this.STORAGE_KEYS.REFRESH_TOKEN);
      const userDataStr = localStorage.getItem(this.STORAGE_KEYS.USER_DATA);
      const lastSyncStr = localStorage.getItem(this.STORAGE_KEYS.LAST_SYNC);
      const isValidStr = localStorage.getItem(this.STORAGE_KEYS.BACKEND_SESSION_VALID);

      if (!accessToken || !refreshToken || !userDataStr) {
        return null;
      }

      const userProfile = JSON.parse(userDataStr);
      
      // Convert numeric ID to UUID format for comparison
      const userIdValue = typeof userProfile.id === 'number' 
        ? `00000000-0000-4000-8000-${userProfile.id.toString().padStart(12, '0')}`
        : userProfile.id.toString();
      
      // Check if this session belongs to the requested user
      if (userIdValue !== userId.value) {
        return null;
      }

      const session = AuthSession.fromPersistence({
        userId: userIdValue,
        accessToken,
        refreshToken,
        userProfile,
        createdAt: new Date(parseInt(lastSyncStr || '0')),
        lastActiveAt: new Date(),
        isValid: isValidStr === 'true'
      });

      return session;
    } catch (error) {
      console.error('Error finding auth session:', error);
      return null;
    }
  }

  public async findByAccessToken(accessToken: string): Promise<AuthSession | null> {
    if (typeof window === 'undefined') return null;

    try {
      const storedAccessToken = localStorage.getItem(this.STORAGE_KEYS.ACCESS_TOKEN);
      
      if (storedAccessToken !== accessToken) {
        return null;
      }

      const refreshToken = localStorage.getItem(this.STORAGE_KEYS.REFRESH_TOKEN);
      const userDataStr = localStorage.getItem(this.STORAGE_KEYS.USER_DATA);
      const lastSyncStr = localStorage.getItem(this.STORAGE_KEYS.LAST_SYNC);
      const isValidStr = localStorage.getItem(this.STORAGE_KEYS.BACKEND_SESSION_VALID);

      if (!refreshToken || !userDataStr) {
        return null;
      }

      const userProfile = JSON.parse(userDataStr);

      // Convert numeric ID to UUID format for domain compatibility
      const userIdValue = typeof userProfile.id === 'number' 
        ? `00000000-0000-4000-8000-${userProfile.id.toString().padStart(12, '0')}`
        : userProfile.id.toString();

      const session = AuthSession.fromPersistence({
        userId: userIdValue,
        accessToken,
        refreshToken,
        userProfile,
        createdAt: new Date(parseInt(lastSyncStr || '0')),
        lastActiveAt: new Date(),
        isValid: isValidStr === 'true'
      });

      return session;
    } catch (error) {
      console.error('Error finding auth session by token:', error);
      return null;
    }
  }

  public async remove(session: AuthSession): Promise<void> {
    if (typeof window === 'undefined') return;

    this.clearStorage();
  }

  public async removeByUserId(userId: UserId): Promise<void> {
    if (typeof window === 'undefined') return;

    // For browser storage, we just clear everything
    // In a real database implementation, we'd filter by user ID
    this.clearStorage();
  }

  public async existsByUserId(userId: UserId): Promise<boolean> {
    const session = await this.findByUserId(userId);
    return session !== null;
  }

  public async cleanupExpiredSessions(): Promise<void> {
    if (typeof window === 'undefined') return;

    try {
      const accessToken = localStorage.getItem(this.STORAGE_KEYS.ACCESS_TOKEN);
      const refreshToken = localStorage.getItem(this.STORAGE_KEYS.REFRESH_TOKEN);

      if (!accessToken || !refreshToken) return;

      // Check if tokens are expired
      const accessExpired = this.isTokenExpired(accessToken);
      const refreshExpired = this.isTokenExpired(refreshToken);

      // If both tokens are expired, clear the session
      if (accessExpired && refreshExpired) {
        this.clearStorage();
      }
    } catch (error) {
      console.error('Error during session cleanup:', error);
      // Clear storage on any error to be safe
      this.clearStorage();
    }
  }

  private clearStorage(): void {
    try {
      // Clear localStorage
      Object.values(this.STORAGE_KEYS).forEach(key => {
        localStorage.removeItem(key);
      });

      // Clear cookies
      Cookies.remove('authToken');
      Cookies.remove('refreshToken');
    } catch (error) {
      console.error('Error clearing storage:', error);
    }
  }

  private isTokenExpired(token: string): boolean {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return true;

      const payload = JSON.parse(atob(parts[1]));
      const now = Math.floor(Date.now() / 1000);
      return payload.exp && payload.exp < now;
    } catch {
      return true;
    }
  }
}