/**
 * Service Configuration
 * 
 * Configures the DI container with all required services
 */

import { Container, SERVICE_IDENTIFIERS, ServiceLifetime } from './Container';
import { IAuthSessionRepository } from '../../domain/repositories/IAuthSessionRepository';
import { AuthSessionRepository } from '../repositories/AuthSessionRepository';
import { IAuthService } from '../../application/ports/output/IAuthService';
import { AuthService } from '../services/AuthService';
import { AuthenticateUserUseCase } from '../../application/use-cases/auth/AuthenticateUserUseCase';
// API Client imports removed - using new OpenAPI generated structure
import { IUserPreferencesRepository } from '../../domain/repositories/IUserPreferencesRepository';
import { UserPreferencesRepository } from '../repositories/UserPreferencesRepository';
import { IUserPreferencesService } from '../../application/ports/output/IUserPreferencesService';
import { UserPreferencesService } from '../services/UserPreferencesService';
import { GetUserPreferencesUseCase } from '../../application/use-cases/preferences/GetUserPreferencesUseCase';
import { UpdateUserPreferencesUseCase } from '../../application/use-cases/preferences/UpdateUserPreferencesUseCase';
import { ResetUserPreferencesUseCase } from '../../application/use-cases/preferences/ResetUserPreferencesUseCase';
import { IBookmarkRepository } from '../../domain/repositories/IBookmarkRepository';
import { BookmarkRepository } from '../repositories/BookmarkRepository';
import { IBookmarkService } from '../../application/ports/output/IBookmarkService';
import { BookmarkService } from '../services/BookmarkService';
import { GetUserBookmarksUseCase } from '../../application/use-cases/bookmarks/GetUserBookmarksUseCase';
import { ToggleBookmarkUseCase } from '../../application/use-cases/bookmarks/ToggleBookmarkUseCase';
import { CheckBookmarkStatusUseCase } from '../../application/use-cases/bookmarks/CheckBookmarkStatusUseCase';
import { GetBookmarkStatsUseCase } from '../../application/use-cases/bookmarks/GetBookmarkStatsUseCase';

export class ServiceConfiguration {
  /**
   * Configure all services in the container
   */
  public static configure(container: Container): void {
    this.configureRepositories(container);
    this.configureServices(container);
    this.configureUseCases(container);
  }

  private static configureRepositories(container: Container): void {
    // Auth Session Repository
    container.registerSingleton<IAuthSessionRepository>(
      'IAuthSessionRepository',
      () => new AuthSessionRepository()
    );

    container.registerSingleton<IAuthSessionRepository>(
      SERVICE_IDENTIFIERS.AUTH_SESSION_REPOSITORY,
      () => new AuthSessionRepository()
    );

    // User Preferences Repository
    container.registerSingleton<IUserPreferencesRepository>(
      'IUserPreferencesRepository',
      (c) => new UserPreferencesRepository(
        c.resolve<IUserPreferencesService>('IUserPreferencesService')
      )
    );

    container.registerSingleton<IUserPreferencesRepository>(
      SERVICE_IDENTIFIERS.USER_PREFERENCES_REPOSITORY,
      (c) => c.resolve<IUserPreferencesRepository>('IUserPreferencesRepository')
    );

    // Bookmark Repository
    container.registerSingleton<IBookmarkRepository>(
      'IBookmarkRepository',
      (c) => new BookmarkRepository(
        c.resolve<IBookmarkService>('IBookmarkService')
      )
    );

    container.registerSingleton<IBookmarkRepository>(
      SERVICE_IDENTIFIERS.BOOKMARK_REPOSITORY,
      (c) => c.resolve<IBookmarkRepository>('IBookmarkRepository')
    );
  }

  private static configureServices(container: Container): void {
    // API Client removed - using OpenAPI generated API directly

    // Auth Service
    container.registerSingleton<IAuthService>(
      'IAuthService',
      () => new AuthService()
    );

    container.registerSingleton<IAuthService>(
      SERVICE_IDENTIFIERS.AUTH_SERVICE,
      (c) => c.resolve<IAuthService>('IAuthService')
    );

    // User Preferences Service
    container.registerSingleton<IUserPreferencesService>(
      'IUserPreferencesService',
      () => new UserPreferencesService()
    );

    container.registerSingleton<IUserPreferencesService>(
      SERVICE_IDENTIFIERS.USER_PREFERENCES_SERVICE,
      (c) => c.resolve<IUserPreferencesService>('IUserPreferencesService')
    );

    // Bookmark Service
    container.registerSingleton<IBookmarkService>(
      'IBookmarkService',
      () => new BookmarkService()
    );

    container.registerSingleton<IBookmarkService>(
      SERVICE_IDENTIFIERS.BOOKMARK_SERVICE,
      (c) => c.resolve<IBookmarkService>('IBookmarkService')
    );
  }

  private static configureUseCases(container: Container): void {
    // Authenticate User Use Case
    container.registerTransient<AuthenticateUserUseCase>(
      'AuthenticateUserUseCase',
      (c) => new AuthenticateUserUseCase(
        c.resolve<IAuthSessionRepository>('IAuthSessionRepository'),
        c.resolve<IAuthService>('IAuthService')
      )
    );

    container.registerTransient<AuthenticateUserUseCase>(
      SERVICE_IDENTIFIERS.AUTHENTICATE_USER_USE_CASE,
      (c) => c.resolve<AuthenticateUserUseCase>('AuthenticateUserUseCase')
    );

    // User Preferences Use Cases
    container.registerTransient<GetUserPreferencesUseCase>(
      'GetUserPreferencesUseCase',
      (c) => new GetUserPreferencesUseCase(
        c.resolve<IUserPreferencesRepository>('IUserPreferencesRepository')
      )
    );

    container.registerTransient<UpdateUserPreferencesUseCase>(
      'UpdateUserPreferencesUseCase',
      (c) => new UpdateUserPreferencesUseCase(
        c.resolve<IUserPreferencesRepository>('IUserPreferencesRepository')
      )
    );

    container.registerTransient<ResetUserPreferencesUseCase>(
      'ResetUserPreferencesUseCase',
      (c) => new ResetUserPreferencesUseCase(
        c.resolve<IUserPreferencesRepository>('IUserPreferencesRepository')
      )
    );

    // Bookmark Use Cases
    container.registerTransient<GetUserBookmarksUseCase>(
      'GetUserBookmarksUseCase',
      (c) => new GetUserBookmarksUseCase(
        c.resolve<IBookmarkRepository>('IBookmarkRepository')
      )
    );

    container.registerTransient<ToggleBookmarkUseCase>(
      'ToggleBookmarkUseCase',
      (c) => new ToggleBookmarkUseCase(
        c.resolve<IBookmarkRepository>('IBookmarkRepository')
      )
    );

    container.registerTransient<CheckBookmarkStatusUseCase>(
      'CheckBookmarkStatusUseCase',
      (c) => new CheckBookmarkStatusUseCase(
        c.resolve<IBookmarkRepository>('IBookmarkRepository')
      )
    );

    container.registerTransient<GetBookmarkStatsUseCase>(
      'GetBookmarkStatsUseCase',
      (c) => new GetBookmarkStatsUseCase(
        c.resolve<IBookmarkRepository>('IBookmarkRepository')
      )
    );
  }
}

/**
 * Initialize the DI container with all services
 */
export function initializeContainer(): Container {
  const container = Container.getInstance();
  ServiceConfiguration.configure(container);
  return container;
}