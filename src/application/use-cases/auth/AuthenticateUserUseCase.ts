/**
 * Authenticate User Use Case
 * 
 * Handles user authentication and session management
 */

import { UseCase } from '../UseCase';
import { AuthSession } from '../../../domain/entities/AuthSession';
import { IAuthSessionRepository } from '../../../domain/repositories/IAuthSessionRepository';
import { IAuthService } from '../../ports/output/IAuthService';
import { ApplicationError } from '../../errors/ApplicationError';

export interface AuthenticateUserRequest {
  accessToken: string;
  refreshToken: string;
}

export interface AuthenticateUserResponse {
  session: {
    userId: string;
    accessToken: string;
    refreshToken: string;
    user: {
      id: number;
      username: string;
      email: string;
      role: string;
      provider: string;
      createdAt: string;
      twitterUsername?: string;
      walletAddress?: string;
      bio?: string;
      profileImage?: {
        url: string;
        filename: string;
        mime_type: string;
      };
    };
    isAuthenticated: boolean;
    needsRefresh: boolean;
  };
}

export class AuthenticateUserUseCase extends UseCase<AuthenticateUserRequest, AuthenticateUserResponse> {
  constructor(
    private readonly authSessionRepository: IAuthSessionRepository,
    private readonly authService: IAuthService
  ) {
    super();
  }

  public async execute(request: AuthenticateUserRequest): Promise<AuthenticateUserResponse> {
    // Validate input
    this.validateRequest(request);

    try {
      // Validate tokens and get user profile
      const userProfile = await this.authService.validateTokenAndGetUser(request.accessToken);
      
      if (!userProfile) {
        throw new ApplicationError(
          'INVALID_TOKEN',
          'Invalid or expired access token',
          401
        );
      }

      // Create auth session
      const session = AuthSession.create(
        request.accessToken,
        request.refreshToken,
        userProfile
      );

      // Save session
      await this.authSessionRepository.save(session);

      // Return response
      return {
        session: {
          userId: session.userId.value,
          accessToken: session.accessToken.value,
          refreshToken: session.refreshToken.value,
          user: session.userProfile,
          isAuthenticated: session.isAuthenticated(),
          needsRefresh: session.needsRefresh()
        }
      };
    } catch (error) {
      if (error instanceof ApplicationError) {
        throw error;
      }
      
      throw new ApplicationError(
        'AUTHENTICATION_FAILED',
        'Failed to authenticate user',
        500,
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }

  private validateRequest(request: AuthenticateUserRequest): void {
    if (!request.accessToken) {
      throw new ApplicationError(
        'INVALID_REQUEST',
        'Access token is required',
        400
      );
    }

    if (!request.refreshToken) {
      throw new ApplicationError(
        'INVALID_REQUEST',
        'Refresh token is required',
        400
      );
    }
  }
}