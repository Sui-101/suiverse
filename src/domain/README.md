# Domain Layer

This directory contains the core business logic of the SuiVerse application, following Domain-Driven Design (DDD) and Clean Architecture principles.

## Structure

- **entities/** - Core business objects with unique identity
  - `Article.ts` - Article aggregate root with business rules
  - `User.ts` - User aggregate root with authentication and profile logic
  - `Project.ts` - Project entity for user submissions
  - `Bookmark.ts` - Bookmark entity for user saved items
  - `UserPreferences.ts` - User preferences entity
  - `AuthSession.ts` - Authentication session entity

- **value-objects/** - Immutable objects that represent concepts without identity
  - `Email.ts` - Email address with validation
  - `UserId.ts` - User identifier
  - `UserRole.ts` - User role enumeration
  - `WalletAddress.ts` - Blockchain wallet address
  - `ValidationResult.ts` - Validation result container

- **repositories/** - Interfaces defining contracts for data persistence
  - `IArticleRepository.ts` - Article persistence operations
  - `IUserRepository.ts` - User persistence operations
  - `IProjectRepository.ts` - Project persistence operations
  - Additional repository interfaces...

- **events/** - Domain events that capture important business occurrences
  - `DomainEvent.ts` - Base domain event class
  - `UserCreatedEvent.ts` - User creation event
  - `UserProfileUpdatedEvent.ts` - Profile update event

- **usecases/** - Application-specific business rules
  - `user/ConnectWalletUseCase.ts` - Wallet connection logic
  - `user/UpdateUserProfileUseCase.ts` - Profile update logic

## Key Principles

1. **Independence**: Domain layer has no dependencies on frameworks, databases, or external services
2. **Business Logic**: All business rules are encapsulated within entities and value objects
3. **Persistence Ignorance**: Entities don't know how they're persisted
4. **Event-Driven**: Important business occurrences are captured as domain events
5. **Validation**: Entities validate their own state and enforce invariants

## Usage Example

```typescript
import { User, Email, UserRole } from '@/src/domain';
import { IUserRepository } from '@/src/domain/repositories';

// Create a new user
const email = Email.create('user@example.com');
const user = User.create(email, 'John Doe', UserRole.Member);

// Update profile
user.updateProfile({
  bio: 'Software developer interested in blockchain',
  socialLinks: {
    twitter: 'johndoe',
    github: 'johndoe'
  }
});

// Connect wallet
const wallet = WalletAddress.create('0x...');
user.connectWallet(wallet);

// Save using repository
await userRepository.save(user);
```

## Migration from lib/domain

The domain logic has been moved from `lib/domain` to `src/domain` to follow clean architecture principles. The old locations have re-export files for backward compatibility, but new code should import directly from `src/domain`.