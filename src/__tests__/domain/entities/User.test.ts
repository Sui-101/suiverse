/**
 * User Entity Tests
 * 
 * Comprehensive tests for User domain entity
 */

import { User } from '../../../domain/entities/User';
import { Email } from '../../../domain/value-objects/Email';
import { UserRole } from '../../../domain/value-objects/UserRole';
import { WalletAddress } from '../../../domain/value-objects/WalletAddress';

describe('User Entity', () => {
  describe('create', () => {
    it('should create a new user with valid data', () => {
      // Arrange
      const email = Email.create('test@example.com');
      const displayName = 'Test User';

      // Act
      const user = User.create(email, displayName);

      // Assert
      expect(user.email).toBe(email);
      expect(user.profile.displayName).toBe(displayName);
      expect(user.role).toEqual(UserRole.Member);
      expect(user.isActive).toBe(true);
      expect(user.isEmailVerified).toBe(false);
      expect(user.domainEvents).toHaveLength(1);
      expect(user.domainEvents[0].eventType).toBe('USER_CREATED');
    });

    it('should create a user with custom role', () => {
      // Arrange
      const email = Email.create('admin@example.com');
      const displayName = 'Admin User';
      const role = UserRole.Admin;

      // Act
      const user = User.create(email, displayName, role);

      // Assert
      expect(user.role).toBe(role);
    });
  });

  describe('updateProfile', () => {
    it('should update user profile', () => {
      // Arrange
      const user = User.create(Email.create('test@example.com'), 'Test User');
      const newProfile = { displayName: 'Updated User', bio: 'Updated bio' };

      // Act
      user.updateProfile(newProfile);

      // Assert
      expect(user.profile.displayName).toBe('Updated User');
      expect(user.profile.bio).toBe('Updated bio');
      expect(user.domainEvents).toHaveLength(2); // Create + Update events
    });

    it('should throw error if user is inactive', () => {
      // Arrange
      const user = User.create(Email.create('test@example.com'), 'Test User');
      user.deactivate();

      // Act & Assert
      expect(() => {
        user.updateProfile({ displayName: 'New Name' });
      }).toThrow('User account is deactivated');
    });

    it('should throw error if display name is empty', () => {
      // Arrange
      const user = User.create(Email.create('test@example.com'), 'Test User');

      // Act & Assert
      expect(() => {
        user.updateProfile({ displayName: '' });
      }).toThrow('Display name is required');
    });

    it('should throw error if display name is too long', () => {
      // Arrange
      const user = User.create(Email.create('test@example.com'), 'Test User');
      const longName = 'a'.repeat(101);

      // Act & Assert
      expect(() => {
        user.updateProfile({ displayName: longName });
      }).toThrow('Display name must be 100 characters or less');
    });

    it('should throw error if bio is too long', () => {
      // Arrange
      const user = User.create(Email.create('test@example.com'), 'Test User');
      const longBio = 'a'.repeat(501);

      // Act & Assert
      expect(() => {
        user.updateProfile({ bio: longBio });
      }).toThrow('Bio must be 500 characters or less');
    });
  });

  describe('connectWallet', () => {
    it('should connect wallet to user', () => {
      // Arrange
      const user = User.create(Email.create('test@example.com'), 'Test User');
      user.verifyEmail();
      const walletAddress = WalletAddress.create('0x1234567890123456789012345678901234567890123456789012345678901234');

      // Act
      user.connectWallet(walletAddress);

      // Assert
      expect(user.walletAddress).toBe(walletAddress);
      expect(user.hasWallet()).toBe(true);
    });

    it('should throw error if user is inactive', () => {
      // Arrange
      const user = User.create(Email.create('test@example.com'), 'Test User');
      user.deactivate();
      const walletAddress = WalletAddress.create('0x1234567890123456789012345678901234567890123456789012345678901234');

      // Act & Assert
      expect(() => {
        user.connectWallet(walletAddress);
      }).toThrow('User account is deactivated');
    });

    it('should throw error if email is not verified', () => {
      // Arrange
      const user = User.create(Email.create('test@example.com'), 'Test User');
      const walletAddress = WalletAddress.create('0x1234567890123456789012345678901234567890123456789012345678901234');

      // Act & Assert
      expect(() => {
        user.connectWallet(walletAddress);
      }).toThrow('Email must be verified');
    });

    it('should throw error if wallet is already connected', () => {
      // Arrange
      const user = User.create(Email.create('test@example.com'), 'Test User');
      user.verifyEmail();
      const walletAddress = WalletAddress.create('0x1234567890123456789012345678901234567890123456789012345678901234');
      user.connectWallet(walletAddress);

      // Act & Assert
      expect(() => {
        user.connectWallet(walletAddress);
      }).toThrow('Wallet is already connected');
    });
  });

  describe('disconnectWallet', () => {
    it('should disconnect wallet from user', () => {
      // Arrange
      const user = User.create(Email.create('test@example.com'), 'Test User');
      user.verifyEmail();
      const walletAddress = WalletAddress.create('0x1234567890123456789012345678901234567890123456789012345678901234');
      user.connectWallet(walletAddress);

      // Act
      user.disconnectWallet();

      // Assert
      expect(user.walletAddress).toBeUndefined();
      expect(user.hasWallet()).toBe(false);
    });

    it('should throw error if no wallet is connected', () => {
      // Arrange
      const user = User.create(Email.create('test@example.com'), 'Test User');

      // Act & Assert
      expect(() => {
        user.disconnectWallet();
      }).toThrow('No wallet is connected');
    });
  });

  describe('verifyEmail', () => {
    it('should verify user email', () => {
      // Arrange
      const user = User.create(Email.create('test@example.com'), 'Test User');

      // Act
      user.verifyEmail();

      // Assert
      expect(user.isEmailVerified).toBe(true);
    });

    it('should throw error if email is already verified', () => {
      // Arrange
      const user = User.create(Email.create('test@example.com'), 'Test User');
      user.verifyEmail();

      // Act & Assert
      expect(() => {
        user.verifyEmail();
      }).toThrow('Email is already verified');
    });
  });

  describe('promoteToAdmin', () => {
    it('should promote user to admin', () => {
      // Arrange
      const user = User.create(Email.create('test@example.com'), 'Test User');
      user.verifyEmail();

      // Act
      user.promoteToAdmin();

      // Assert
      expect(user.role.isAdmin()).toBe(true);
    });

    it('should throw error if user is already admin', () => {
      // Arrange
      const user = User.create(Email.create('test@example.com'), 'Test User', UserRole.Admin);
      user.verifyEmail();

      // Act & Assert
      expect(() => {
        user.promoteToAdmin();
      }).toThrow('User is already an admin');
    });

    it('should throw error if email is not verified', () => {
      // Arrange
      const user = User.create(Email.create('test@example.com'), 'Test User');

      // Act & Assert
      expect(() => {
        user.promoteToAdmin();
      }).toThrow('Email must be verified');
    });
  });

  describe('business rules', () => {
    it('canSubmitProjects should return true for active verified users', () => {
      // Arrange
      const user = User.create(Email.create('test@example.com'), 'Test User');
      user.verifyEmail();

      // Act & Assert
      expect(user.canSubmitProjects()).toBe(true);
    });

    it('canSubmitProjects should return false for inactive users', () => {
      // Arrange
      const user = User.create(Email.create('test@example.com'), 'Test User');
      user.verifyEmail();
      user.deactivate();

      // Act & Assert
      expect(user.canSubmitProjects()).toBe(false);
    });

    it('canSubmitProjects should return false for unverified users', () => {
      // Arrange
      const user = User.create(Email.create('test@example.com'), 'Test User');

      // Act & Assert
      expect(user.canSubmitProjects()).toBe(false);
    });

    it('canAccessAdminFeatures should return true for active admin users', () => {
      // Arrange
      const user = User.create(Email.create('admin@example.com'), 'Admin User', UserRole.Admin);

      // Act & Assert
      expect(user.canAccessAdminFeatures()).toBe(true);
    });

    it('canAccessAdminFeatures should return false for non-admin users', () => {
      // Arrange
      const user = User.create(Email.create('test@example.com'), 'Test User');

      // Act & Assert
      expect(user.canAccessAdminFeatures()).toBe(false);
    });
  });

  describe('equality', () => {
    it('should be equal if same ID', () => {
      // Arrange
      const userData = {
        id: 'test-id',
        email: 'test@example.com',
        role: 'member',
        profile: { displayName: 'Test User' },
        preferences: { theme: 'auto' as const, language: 'en', notifications: { email: true, push: true, marketing: false } },
        createdAt: new Date(),
        updatedAt: new Date(),
        isActive: true,
        isEmailVerified: false
      };

      const user1 = User.fromPersistence(userData);
      const user2 = User.fromPersistence(userData);

      // Act & Assert
      expect(user1.equals(user2)).toBe(true);
    });

    it('should not be equal if different ID', () => {
      // Arrange
      const userData1 = {
        id: 'test-id-1',
        email: 'test@example.com',
        role: 'member',
        profile: { displayName: 'Test User' },
        preferences: { theme: 'auto' as const, language: 'en', notifications: { email: true, push: true, marketing: false } },
        createdAt: new Date(),
        updatedAt: new Date(),
        isActive: true,
        isEmailVerified: false
      };

      const userData2 = { ...userData1, id: 'test-id-2' };

      const user1 = User.fromPersistence(userData1);
      const user2 = User.fromPersistence(userData2);

      // Act & Assert
      expect(user1.equals(user2)).toBe(false);
    });
  });
});