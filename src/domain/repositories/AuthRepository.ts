/**
 * Auth Repository Interface
 * 
 * Repository interface for authentication operations
 */

import { AuthSession } from '../entities/AuthSession';
import { Email } from '@/src/domain/value-objects/Email';

export interface AuthRepository {
  /**
   * Authenticate user with email and password
   */
  authenticate(email: Email, password: string): Promise<AuthSession | null>;

  /**
   * Send verification email
   */
  sendVerificationEmail(email: Email): Promise<void>;

  /**
   * Verify email with code
   */
  verifyEmailCode(email: Email, code: string): Promise<boolean>;

  /**
   * Refresh access token
   */
  refreshToken(refreshToken: string): Promise<AuthSession | null>;

  /**
   * Revoke all tokens for a user
   */
  revokeTokens(userId: string): Promise<void>;

  /**
   * Create auth session
   */
  createSession(userId: string): Promise<AuthSession>;

  /**
   * Validate access token
   */
  validateToken(token: string): Promise<boolean>;
}