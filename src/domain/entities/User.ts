/**
 * User Domain Entity
 * 
 * Core business entity representing a user in the SuiVerse platform
 * Contains business rules and invariants
 */

import { ValueObject } from '../value-objects/ValueObject';
import { Email } from '../value-objects/Email';
import { UserId } from '../value-objects/UserId';
import { UserRole } from '../value-objects/UserRole';
import { WalletAddress } from '../value-objects/WalletAddress';
import { DomainEvent } from '../events/DomainEvent';
import { UserCreatedEvent } from '../events/UserCreatedEvent';
import { UserProfileUpdatedEvent } from '../events/UserProfileUpdatedEvent';

export interface UserProfile {
  readonly displayName: string;
  readonly bio?: string;
  readonly avatarUrl?: string;
  readonly socialLinks?: {
    readonly twitter?: string;
    readonly github?: string;
    readonly website?: string;
  };
}

export interface UserPreferences {
  readonly theme: 'light' | 'dark' | 'auto';
  readonly language: string;
  readonly notifications: {
    readonly email: boolean;
    readonly push: boolean;
    readonly marketing: boolean;
  };
}

export interface UserStats {
  readonly articlesRead: number;
  readonly certificatesEarned: number;
  readonly projectsSubmitted: number;
  readonly totalPoints: number;
  readonly rankPosition?: number;
}

export class User {
  private _domainEvents: DomainEvent[] = [];

  private constructor(
    private readonly _id: UserId,
    private readonly _email: Email,
    private _role: UserRole,
    private _profile: UserProfile,
    private _preferences: UserPreferences,
    private _walletAddress?: WalletAddress,
    private _stats?: UserStats,
    private readonly _createdAt: Date = new Date(),
    private _updatedAt: Date = new Date(),
    private _isActive: boolean = true,
    private _isEmailVerified: boolean = false
  ) {
    this.validate();
  }

  // Factory method for creating new users
  public static create(
    email: Email,
    displayName: string,
    role: UserRole = UserRole.Member
  ): User {
    const id = UserId.generate();
    const profile: UserProfile = { displayName };
    const preferences: UserPreferences = {
      theme: 'auto',
      language: 'en',
      notifications: {
        email: true,
        push: true,
        marketing: false
      }
    };

    const user = new User(id, email, role, profile, preferences);
    user.addDomainEvent(new UserCreatedEvent(id.value, email.value));
    
    return user;
  }

  // Factory method for reconstructing from persistence
  public static fromPersistence(data: {
    id: string;
    email: string;
    role: string;
    profile: UserProfile;
    preferences: UserPreferences;
    walletAddress?: string;
    stats?: UserStats;
    createdAt: Date;
    updatedAt: Date;
    isActive: boolean;
    isEmailVerified: boolean;
  }): User {
    return new User(
      UserId.fromString(data.id),
      Email.create(data.email),
      UserRole.fromString(data.role),
      data.profile,
      data.preferences,
      data.walletAddress ? WalletAddress.create(data.walletAddress) : undefined,
      data.stats,
      data.createdAt,
      data.updatedAt,
      data.isActive,
      data.isEmailVerified
    );
  }

  // Getters
  public get id(): UserId {
    return this._id;
  }

  public get email(): Email {
    return this._email;
  }

  public get role(): UserRole {
    return this._role;
  }

  public get profile(): UserProfile {
    return this._profile;
  }

  public get preferences(): UserPreferences {
    return this._preferences;
  }

  public get walletAddress(): WalletAddress | undefined {
    return this._walletAddress;
  }

  public get stats(): UserStats | undefined {
    return this._stats;
  }

  public get createdAt(): Date {
    return this._createdAt;
  }

  public get updatedAt(): Date {
    return this._updatedAt;
  }

  public get isActive(): boolean {
    return this._isActive;
  }

  public get isEmailVerified(): boolean {
    return this._isEmailVerified;
  }

  public get domainEvents(): readonly DomainEvent[] {
    return [...this._domainEvents];
  }

  // Business methods
  public updateProfile(newProfile: Partial<UserProfile>): void {
    this.ensureIsActive();
    
    const updatedProfile = { ...this._profile, ...newProfile };
    this.validateProfile(updatedProfile);
    
    this._profile = updatedProfile;
    this._updatedAt = new Date();
    
    this.addDomainEvent(new UserProfileUpdatedEvent(this._id.value, updatedProfile));
  }

  public updatePreferences(newPreferences: Partial<UserPreferences>): void {
    this.ensureIsActive();
    
    this._preferences = { ...this._preferences, ...newPreferences };
    this._updatedAt = new Date();
  }

  public connectWallet(walletAddress: WalletAddress): void {
    this.ensureIsActive();
    this.ensureEmailVerified();
    
    if (this._walletAddress && this._walletAddress.equals(walletAddress)) {
      throw new Error('Wallet is already connected');
    }
    
    this._walletAddress = walletAddress;
    this._updatedAt = new Date();
  }

  public disconnectWallet(): void {
    this.ensureIsActive();
    
    if (!this._walletAddress) {
      throw new Error('No wallet is connected');
    }
    
    this._walletAddress = undefined;
    this._updatedAt = new Date();
  }

  public verifyEmail(): void {
    if (this._isEmailVerified) {
      throw new Error('Email is already verified');
    }
    
    this._isEmailVerified = true;
    this._updatedAt = new Date();
  }

  public promoteToAdmin(): void {
    this.ensureIsActive();
    this.ensureEmailVerified();
    
    if (this._role.isAdmin()) {
      throw new Error('User is already an admin');
    }
    
    this._role = UserRole.Admin;
    this._updatedAt = new Date();
  }

  public deactivate(): void {
    if (!this._isActive) {
      throw new Error('User is already deactivated');
    }
    
    this._isActive = false;
    this._updatedAt = new Date();
  }

  public reactivate(): void {
    if (this._isActive) {
      throw new Error('User is already active');
    }
    
    this._isActive = true;
    this._updatedAt = new Date();
  }

  public updateStats(stats: UserStats): void {
    this._stats = stats;
    this._updatedAt = new Date();
  }

  public hasWallet(): boolean {
    return this._walletAddress !== undefined;
  }

  public canSubmitProjects(): boolean {
    return this._isActive && this._isEmailVerified;
  }

  public canAccessAdminFeatures(): boolean {
    return this._isActive && this._role.isAdmin();
  }

  public clearDomainEvents(): void {
    this._domainEvents = [];
  }

  // Private methods
  private validate(): void {
    if (!this._id) {
      throw new Error('User ID is required');
    }
    if (!this._email) {
      throw new Error('Email is required');
    }
    if (!this._role) {
      throw new Error('Role is required');
    }
    this.validateProfile(this._profile);
  }

  private validateProfile(profile: UserProfile): void {
    if (!profile.displayName || profile.displayName.trim().length === 0) {
      throw new Error('Display name is required');
    }
    if (profile.displayName.length > 100) {
      throw new Error('Display name must be 100 characters or less');
    }
    if (profile.bio && profile.bio.length > 500) {
      throw new Error('Bio must be 500 characters or less');
    }
  }

  private ensureIsActive(): void {
    if (!this._isActive) {
      throw new Error('User account is deactivated');
    }
  }

  private ensureEmailVerified(): void {
    if (!this._isEmailVerified) {
      throw new Error('Email must be verified');
    }
  }

  private addDomainEvent(event: DomainEvent): void {
    this._domainEvents.push(event);
  }

  // Equality
  public equals(other: User): boolean {
    return this._id.equals(other._id);
  }

  // Serialization for persistence
  public toPersistence(): {
    id: string;
    email: string;
    role: string;
    profile: UserProfile;
    preferences: UserPreferences;
    walletAddress?: string;
    stats?: UserStats;
    createdAt: Date;
    updatedAt: Date;
    isActive: boolean;
    isEmailVerified: boolean;
  } {
    return {
      id: this._id.value,
      email: this._email.value,
      role: this._role.value,
      profile: this._profile,
      preferences: this._preferences,
      walletAddress: this._walletAddress?.value,
      stats: this._stats,
      createdAt: this._createdAt,
      updatedAt: this._updatedAt,
      isActive: this._isActive,
      isEmailVerified: this._isEmailVerified
    };
  }
}