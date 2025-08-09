/**
 * Mock Auth Repository
 * 
 * Mock implementation of AuthRepository for development
 */

import { AuthRepository } from '@/src/domain/repositories/AuthRepository';
import { AuthSession } from '@/src/domain/entities/AuthSession';
import { Email } from '@/src/domain/value-objects/Email';
import { User } from '@/src/domain/entities/User';
import { UserId } from '@/src/domain/value-objects/UserId';

export class MockAuthRepository implements AuthRepository {
  private sessions: Map<string, AuthSession> = new Map();
  private verificationCodes: Map<string, string> = new Map();
  
  // Mock credentials
  private readonly MOCK_EMAIL = 'admin@suiverse.org';
  private readonly MOCK_PASSWORD = 'qwer12#$';

  async authenticate(email: Email, password: string): Promise<AuthSession | null> {
    // Mock authentication - only allow specific credentials
    if (email.value !== this.MOCK_EMAIL || password !== this.MOCK_PASSWORD) {
      return null;
    }

    // Create mock admin user with fixed ID for consistency
    const user = User.fromPersistence({
      id: 'mock-admin-user-001',
      email: email.value,
      role: 'admin',
      profile: { displayName: 'Admin' },
      preferences: {
        theme: 'auto',
        language: 'en',
        notifications: {
          email: true,
          push: true,
          marketing: false
        }
      },
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true,
      isEmailVerified: true
    });

    // Create session
    const session = AuthSession.create(
      user,
      'mock_access_token_' + Date.now(),
      'mock_refresh_token_' + Date.now()
    );

    this.sessions.set(session.accessToken, session);
    return session;
  }

  async sendVerificationEmail(email: Email): Promise<void> {
    // Generate mock verification code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    this.verificationCodes.set(email.value, code);
    
    // In real implementation, would send actual email
    console.log(`Verification code for ${email.value}: ${code}`);
  }

  async verifyEmailCode(email: Email, code: string): Promise<boolean> {
    const storedCode = this.verificationCodes.get(email.value);
    return storedCode === code;
  }

  async refreshToken(refreshToken: string): Promise<AuthSession | null> {
    // Find session by refresh token
    for (const session of this.sessions.values()) {
      if (session.refreshToken === refreshToken && !session.isExpired()) {
        // Create new session with new tokens
        const newSession = AuthSession.create(
          session.user,
          'mock_access_token_' + Date.now(),
          'mock_refresh_token_' + Date.now()
        );
        
        this.sessions.set(newSession.accessToken, newSession);
        return newSession;
      }
    }
    
    return null;
  }

  async revokeTokens(userId: string): Promise<void> {
    // Remove all sessions for user
    for (const [token, session] of this.sessions.entries()) {
      if (session.user.id.value === userId) {
        this.sessions.delete(token);
      }
    }
  }

  async createSession(userId: string): Promise<AuthSession> {
    // Create mock user
    const user = User.create(
      Email.create('mock@example.com'),
      'Mock User'
    );

    const session = AuthSession.create(
      user,
      'mock_access_token_' + Date.now(),
      'mock_refresh_token_' + Date.now()
    );

    this.sessions.set(session.accessToken, session);
    return session;
  }

  async validateToken(token: string): Promise<boolean> {
    const session = this.sessions.get(token);
    return session ? !session.isExpired() : false;
  }
}