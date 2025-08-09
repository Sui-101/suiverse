/**
 * Auth Session Domain Entity
 * 
 * Represents an authenticated user session in the domain
 */

import { ValueObject } from '../value-objects/ValueObject';
import { UserId } from '../value-objects/UserId';
import { Email } from '../value-objects/Email';
import { DomainEvent } from '../events/DomainEvent';

export interface AuthToken extends ValueObject<string> {
  isExpired(): boolean;
  getPayload(): any;
}

export class JwtToken extends ValueObject<string> {
  protected validate(): void {
    if (!this._value) {
      throw new Error('Token cannot be empty');
    }
    
    const parts = this._value.split('.');
    if (parts.length !== 3) {
      throw new Error('Invalid JWT token format');
    }
  }

  public isExpired(): boolean {
    try {
      const payload = this.getPayload();
      const now = Math.floor(Date.now() / 1000);
      return payload.exp && payload.exp < now;
    } catch {
      return true;
    }
  }

  public getPayload(): any {
    try {
      const base64Payload = this._value.split('.')[1];
      const payload = atob(base64Payload);
      return JSON.parse(payload);
    } catch {
      throw new Error('Invalid token payload');
    }
  }

  public static create(token: string): JwtToken {
    return new JwtToken(token);
  }
}

export interface UserProfile {
  readonly id: number;
  readonly username: string;
  readonly email: string;
  readonly role: string;
  readonly provider: string;
  readonly createdAt: string;
  readonly twitterUsername?: string;
  readonly walletAddress?: string;
  readonly bio?: string;
  readonly profileImage?: {
    url: string;
    filename: string;
    mime_type: string;
  };
}

export class AuthSession {
  private _domainEvents: DomainEvent[] = [];

  private constructor(
    private readonly _userId: UserId,
    private readonly _accessToken: JwtToken,
    private readonly _refreshToken: JwtToken,
    private readonly _userProfile: UserProfile,
    private readonly _createdAt: Date = new Date(),
    private _lastActiveAt: Date = new Date(),
    private _isValid: boolean = true
  ) {
    this.validate();
  }

  // Factory method for creating new session
  public static create(
    accessToken: string,
    refreshToken: string,
    userProfile: UserProfile
  ): AuthSession {
    // Generate a UUID for numeric IDs from the API
    // This maintains domain integrity while handling API's numeric IDs
    const userIdValue = typeof userProfile.id === 'number' 
      ? `00000000-0000-4000-8000-${userProfile.id.toString().padStart(12, '0')}`
      : userProfile.id.toString();
    
    const userId = UserId.fromString(userIdValue);
    const accessJwt = JwtToken.create(accessToken);
    const refreshJwt = JwtToken.create(refreshToken);

    return new AuthSession(userId, accessJwt, refreshJwt, userProfile);
  }

  // Factory method for reconstructing from persistence
  public static fromPersistence(data: {
    userId: string;
    accessToken: string;
    refreshToken: string;
    userProfile: UserProfile;
    createdAt: Date;
    lastActiveAt: Date;
    isValid: boolean;
  }): AuthSession {
    return new AuthSession(
      UserId.fromString(data.userId),
      JwtToken.create(data.accessToken),
      JwtToken.create(data.refreshToken),
      data.userProfile,
      data.createdAt,
      data.lastActiveAt,
      data.isValid
    );
  }

  // Getters
  public get userId(): UserId {
    return this._userId;
  }

  public get accessToken(): JwtToken {
    return this._accessToken;
  }

  public get refreshToken(): JwtToken {
    return this._refreshToken;
  }

  public get userProfile(): UserProfile {
    return this._userProfile;
  }

  public get createdAt(): Date {
    return this._createdAt;
  }

  public get lastActiveAt(): Date {
    return this._lastActiveAt;
  }

  public get isValid(): boolean {
    return this._isValid;
  }

  public get domainEvents(): readonly DomainEvent[] {
    return [...this._domainEvents];
  }

  // Business methods
  public updateActivity(): void {
    this.ensureValid();
    this._lastActiveAt = new Date();
  }

  public invalidate(): void {
    this._isValid = false;
    // Add domain event for session invalidated
  }

  public isAuthenticated(): boolean {
    return this._isValid && 
           !this._accessToken.isExpired() && 
           !this._refreshToken.isExpired();
  }

  public needsRefresh(): boolean {
    return this._isValid && 
           this._accessToken.isExpired() && 
           !this._refreshToken.isExpired();
  }

  public canBeRefreshed(): boolean {
    return this._isValid && !this._refreshToken.isExpired();
  }

  public hasRole(role: string): boolean {
    return this._userProfile.role === role;
  }

  public hasAnyRole(roles: string[]): boolean {
    return roles.includes(this._userProfile.role);
  }

  public isAdmin(): boolean {
    return this.hasRole('admin');
  }

  public isModerator(): boolean {
    return this.hasAnyRole(['admin', 'moderator']);
  }

  public hasWallet(): boolean {
    return !!this._userProfile.walletAddress;
  }

  public getEmail(): Email {
    return Email.create(this._userProfile.email);
  }

  public clearDomainEvents(): void {
    this._domainEvents = [];
  }

  // Private methods
  private validate(): void {
    if (!this._userId) {
      throw new Error('User ID is required');
    }
    if (!this._accessToken) {
      throw new Error('Access token is required');
    }
    if (!this._refreshToken) {
      throw new Error('Refresh token is required');
    }
    if (!this._userProfile) {
      throw new Error('User profile is required');
    }
  }

  private ensureValid(): void {
    if (!this._isValid) {
      throw new Error('Session is not valid');
    }
  }

  private addDomainEvent(event: DomainEvent): void {
    this._domainEvents.push(event);
  }

  // Serialization for persistence
  public toPersistence(): {
    userId: string;
    accessToken: string;
    refreshToken: string;
    userProfile: UserProfile;
    createdAt: Date;
    lastActiveAt: Date;
    isValid: boolean;
  } {
    return {
      userId: this._userId.value,
      accessToken: this._accessToken.value,
      refreshToken: this._refreshToken.value,
      userProfile: this._userProfile,
      createdAt: this._createdAt,
      lastActiveAt: this._lastActiveAt,
      isValid: this._isValid
    };
  }

  // Legacy compatibility - convert to old AuthState format
  public toLegacyAuthState(): {
    user: UserProfile;
    accessToken: string;
    refreshToken: string;
  } {
    return {
      user: this._userProfile,
      accessToken: this._accessToken.value,
      refreshToken: this._refreshToken.value
    };
  }
}