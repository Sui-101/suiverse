/**
 * Auth Service Implementation
 * 
 * Handles authentication operations with the backend API
 */

import { IAuthService, TokenRefreshResult } from '../../application/ports/output/IAuthService';
import { UserProfile } from '../../domain/entities/AuthSession';
import { authApi, usersApi } from '@/src/infrastructure/api';

export class AuthService implements IAuthService {
  constructor() {}

  public async validateTokenAndGetUser(accessToken: string): Promise<UserProfile | null> {
    try {
      if (!this.validateTokenFormat(accessToken)) {
        return null;
      }

      if (this.isTokenExpired(accessToken)) {
        return null;
      }

      // Call API to validate token and get user profile
      try {
        const response = await usersApi.getCurrentUserApiV1UsersMeGet();
        
        if (!response.data?.data) {
          return null;
        }
        
        const userData = response.data.data;

        // Transform API response to UserProfile format
        return {
          id: userData.id,
          username: userData.username,
          email: userData.email,
          role: userData.role,
          provider: userData.provider,
          createdAt: userData.created_at,
          twitterUsername: userData.twitter_username,
          walletAddress: userData.wallet_address,
          bio: userData.bio,
          profileImage: userData.profile
        };
      } catch (innerError) {
        console.error('API call failed:', innerError);
        return null;
      }
    } catch (error) {
      console.error('Error validating token and getting user:', error);
      return null;
    }
  }

  public async refreshToken(refreshToken: string): Promise<TokenRefreshResult> {
    try {
      if (!this.validateTokenFormat(refreshToken)) {
        throw new Error('Invalid refresh token format');
      }

      if (this.isTokenExpired(refreshToken)) {
        throw new Error('Refresh token is expired');
      }

      // TODO: Implement when refresh API is available in OpenAPI spec
      const response = await apiClient.post<{
        success: boolean;
        data: {
          access_token: string;
          refresh_token: string;
        };
      }>('/auth/refresh', {
        refresh_token: refreshToken
      });

      if (!response.success) {
        throw new Error('Failed to refresh token');
      }

      return {
        accessToken: response.data.access_token,
        refreshToken: response.data.refresh_token
      };
    } catch (error) {
      throw new Error(`Token refresh failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  public validateTokenFormat(token: string): boolean {
    if (!token || typeof token !== 'string') {
      return false;
    }

    try {
      const parts = token.split('.');
      return parts.length === 3;
    } catch {
      return false;
    }
  }

  public isTokenExpired(token: string): boolean {
    try {
      if (!this.validateTokenFormat(token)) {
        return true;
      }

      const payload = this.getTokenPayload(token);
      const now = Math.floor(Date.now() / 1000);
      return payload.exp && payload.exp < now;
    } catch {
      return true;
    }
  }

  public getTokenExpiration(token: string): Date | null {
    try {
      if (!this.validateTokenFormat(token)) {
        return null;
      }

      const payload = this.getTokenPayload(token);
      return payload.exp ? new Date(payload.exp * 1000) : null;
    } catch {
      return null;
    }
  }

  public async revokeTokens(accessToken: string, refreshToken: string): Promise<void> {
    try {
      // TODO: Implement when logout API is available in OpenAPI spec
      await apiClient.post('/auth/logout', {
        access_token: accessToken,
        refresh_token: refreshToken
      }, {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });
    } catch (error) {
      // Log error but don't throw - logout should always succeed locally
      console.error('Error revoking tokens on server:', error);
    }
  }

  private getTokenPayload(token: string): any {
    try {
      const base64Payload = token.split('.')[1];
      const payload = atob(base64Payload);
      return JSON.parse(payload);
    } catch {
      throw new Error('Invalid token payload');
    }
  }
}