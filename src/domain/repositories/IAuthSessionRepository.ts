/**
 * Auth Session Repository Interface
 * 
 * Defines the contract for persisting and retrieving auth sessions
 */

import { AuthSession } from '../entities/AuthSession';
import { UserId } from '../value-objects/UserId';

export interface IAuthSessionRepository {
  /**
   * Save an auth session
   */
  save(session: AuthSession): Promise<void>;

  /**
   * Find a session by user ID
   */
  findByUserId(userId: UserId): Promise<AuthSession | null>;

  /**
   * Find a session by access token
   */
  findByAccessToken(accessToken: string): Promise<AuthSession | null>;

  /**
   * Remove a session
   */
  remove(session: AuthSession): Promise<void>;

  /**
   * Remove session by user ID
   */
  removeByUserId(userId: UserId): Promise<void>;

  /**
   * Check if a session exists for user
   */
  existsByUserId(userId: UserId): Promise<boolean>;

  /**
   * Clean up expired sessions
   */
  cleanupExpiredSessions(): Promise<void>;
}