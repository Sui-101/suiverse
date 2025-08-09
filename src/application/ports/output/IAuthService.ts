/**
 * Auth Service Interface
 * 
 * Defines the contract for authentication operations
 */

import { UserProfile } from '../../domain/entities/AuthSession';

export interface TokenRefreshResult {
  accessToken: string;
  refreshToken: string;
}

export interface IAuthService {
  /**
   * Validate access token and get user profile
   */
  validateTokenAndGetUser(accessToken: string): Promise<UserProfile | null>;

  /**
   * Refresh access token using refresh token
   */
  refreshToken(refreshToken: string): Promise<TokenRefreshResult>;

  /**
   * Validate token format and structure
   */
  validateTokenFormat(token: string): boolean;

  /**
   * Check if token is expired
   */
  isTokenExpired(token: string): boolean;

  /**
   * Get token expiration time
   */
  getTokenExpiration(token: string): Date | null;

  /**
   * Revoke tokens (logout)
   */
  revokeTokens(accessToken: string, refreshToken: string): Promise<void>;
}