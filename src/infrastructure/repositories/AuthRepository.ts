/**
 * Auth Repository Implementation
 * 
 * Infrastructure implementation of the auth repository interface
 */

import { AuthRepository as IAuthRepository } from '../../domain/repositories/AuthRepository';
import { AuthSession } from '../../domain/entities/AuthSession';
import { Email } from '../../domain/value-objects/Email';
import { authApi } from '../api';

export class AuthRepository implements IAuthRepository {
  async authenticate(email: Email, password: string): Promise<AuthSession | null> {
    try {
      const response = await authApi.v1AuthLoginPost({
        email: email.value,
        password
      });

      if (response.data?.success && response.data?.data) {
        const authData = response.data.data;
        
        const userProfile = {
          id: authData.user?.id || 0,
          username: authData.user?.username || '',
          email: authData.user?.email || email.value,
          role: authData.user?.role || 'member',
          provider: authData.user?.provider || 'email',
          createdAt: authData.user?.created_at || new Date().toISOString(),
          twitterUsername: authData.user?.twitter_username,
          walletAddress: authData.user?.wallet_address,
          bio: authData.user?.bio,
          profileImage: authData.user?.profile_image
        };

        return AuthSession.create(
          authData.access_token || '',
          authData.refresh_token || '',
          userProfile
        );
      }

      return null;
    } catch (error) {
      console.error('Authentication failed:', error);
      return null;
    }
  }

  async sendVerificationEmail(email: Email): Promise<void> {
    try {
      await authApi.v1AuthResendVerificationPost({
        email: email.value
      });
    } catch (error) {
      console.error('Failed to send verification email:', error);
      throw new Error('Failed to send verification email');
    }
  }

  async verifyEmailCode(email: Email, code: string): Promise<boolean> {
    try {
      const response = await authApi.v1AuthVerifyEmailPost(code);
      return response.data?.success || false;
    } catch (error) {
      console.error('Email verification failed:', error);
      return false;
    }
  }

  async refreshToken(refreshToken: string): Promise<AuthSession | null> {
    try {
      const response = await authApi.v1AuthRefreshPost({
        refresh_token: refreshToken
      });

      if (response.data?.success && response.data?.data) {
        const tokenData = response.data.data;
        
        // For refresh, we don't get full user data, so we'll need to validate the token
        // to get user info or return a partial session
        return AuthSession.create(
          tokenData.access_token || '',
          tokenData.refresh_token || refreshToken,
          {
            id: 0, // Will be populated from token validation
            username: '',
            email: '',
            role: 'member',
            provider: 'email',
            createdAt: new Date().toISOString()
          }
        );
      }

      return null;
    } catch (error) {
      console.error('Token refresh failed:', error);
      return null;
    }
  }

  async revokeTokens(userId: string): Promise<void> {
    // TODO: Implement when API endpoint is available
    console.log('Token revocation not implemented yet');
  }

  async createSession(userId: string): Promise<AuthSession> {
    // This would typically be handled by the login endpoint
    throw new Error('Direct session creation not supported - use authenticate instead');
  }

  async validateToken(token: string): Promise<boolean> {
    try {
      const response = await authApi.v1AuthValidateGet(`Bearer ${token}`);
      return response.data?.success || false;
    } catch (error) {
      console.error('Token validation failed:', error);
      return false;
    }
  }
}