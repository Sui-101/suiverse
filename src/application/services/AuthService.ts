/**
 * Auth Service
 * 
 * Application service for authentication operations
 */

import { User } from '@/src/domain/entities/User';
import { AuthSession } from '@/src/domain/entities/AuthSession';
import { UserRepository } from '@/src/domain/repositories/UserRepository';
import { AuthRepository } from '@/src/domain/repositories/AuthRepository';
import { Email } from '@/src/domain/value-objects/Email';
import { ValidationError, UnauthorizedError } from '../errors/ApplicationError';

export class AuthService {
  constructor(
    private userRepository: UserRepository,
    private authRepository: AuthRepository
  ) {}

  /**
   * Login with email and password
   */
  async login(email: string, password: string): Promise<AuthSession> {
    // Validate email
    const emailVO = Email.create(email);
    
    // Authenticate
    const session = await this.authRepository.authenticate(emailVO, password);
    
    if (!session) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Update last login
    const user = await this.userRepository.findByEmail(emailVO);
    if (user) {
      user.updateLastLogin();
      await this.userRepository.update(user);
    }

    return session;
  }

  /**
   * Signup with email, password and name
   */
  async signup(email: string, password: string, name: string): Promise<void> {
    // Validate inputs
    if (!name || name.length < 2) {
      throw new ValidationError('Name must be at least 2 characters');
    }

    if (!password || password.length < 8) {
      throw new ValidationError('Password must be at least 8 characters');
    }

    const emailVO = Email.create(email);

    // Check if user already exists
    const existingUser = await this.userRepository.findByEmail(emailVO);
    if (existingUser) {
      throw new ValidationError('User with this email already exists');
    }

    // Create new user
    const user = User.create(emailVO, name);
    user.deactivate(); // Requires email verification

    await this.userRepository.save(user);

    // Send verification email
    await this.authRepository.sendVerificationEmail(emailVO);
  }

  /**
   * Verify email with code
   */
  async verifyEmail(email: string, code: string): Promise<void> {
    const emailVO = Email.create(email);
    
    const isValid = await this.authRepository.verifyEmailCode(emailVO, code);
    if (!isValid) {
      throw new ValidationError('Invalid verification code');
    }

    // Activate user
    const user = await this.userRepository.findByEmail(emailVO);
    if (user) {
      user.activate();
      await this.userRepository.update(user);
    }
  }

  /**
   * Resend verification email
   */
  async resendVerification(email: string): Promise<void> {
    const emailVO = Email.create(email);
    
    const user = await this.userRepository.findByEmail(emailVO);
    if (!user) {
      throw new ValidationError('User not found');
    }

    if (user.isActive) {
      throw new ValidationError('User is already verified');
    }

    await this.authRepository.sendVerificationEmail(emailVO);
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken: string): Promise<AuthSession> {
    const session = await this.authRepository.refreshToken(refreshToken);
    
    if (!session) {
      throw new UnauthorizedError('Invalid refresh token');
    }

    return session;
  }

  /**
   * Logout
   */
  async logout(userId: string): Promise<void> {
    await this.authRepository.revokeTokens(userId);
  }

  /**
   * Get current user
   */
  async getCurrentUser(userId: string): Promise<User | null> {
    return await this.userRepository.findById(userId);
  }

  /**
   * OAuth login/signup
   */
  async oauthLogin(provider: string, profile: any): Promise<AuthSession> {
    // Implementation would handle OAuth flow
    // This is a placeholder for OAuth integration
    throw new Error('OAuth not implemented');
  }
}