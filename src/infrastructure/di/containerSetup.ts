/**
 * Container Setup
 * 
 * Configures dependency injection container with all services
 */

import { Container, SERVICE_IDENTIFIERS } from './Container';
import { MockArticleRepository } from '../repositories/MockArticleRepository';
import { MockProjectRepository } from '../repositories/MockProjectRepository';
import { MockUserRepository } from '../repositories/MockUserRepository';
import { MockAuthRepository } from '../repositories/MockAuthRepository';
import { ArticleRepository } from '../repositories/ArticleRepository';
import { ProjectRepository } from '../repositories/ProjectRepository';
import { UserRepository } from '../repositories/UserRepository';
import { AuthRepository } from '../repositories/AuthRepository';
import { ArticleService } from '../../application/services/ArticleService';
import { ProjectService } from '../../application/services/ProjectService';
import { AuthService } from '../../application/services/AuthService';
import { EnvironmentConfig } from '../config/EnvironmentConfig';

/**
 * Setup dependency injection container with all required services
 */
export function setupContainer(): Container {
  const container = Container.getInstance();
  const environmentConfig = EnvironmentConfig.getInstance();
  const shouldUseMockData = environmentConfig.shouldUseMockData();

  console.log('Setting up DI Container');
  console.log(`Environment: ${environmentConfig.getEnvironment()}`);
  console.log(`Using ${shouldUseMockData ? 'Mock' : 'Real'} repositories`);

  // Register repositories based on environment
  container.registerSingleton(
    'ArticleRepository',
    () => shouldUseMockData ? new MockArticleRepository() : new ArticleRepository()
  );

  container.registerSingleton(
    'ProjectRepository', 
    () => shouldUseMockData ? new MockProjectRepository() : new ProjectRepository()
  );

  container.registerSingleton(
    'UserRepository',
    () => shouldUseMockData ? new MockUserRepository() : new UserRepository()
  );

  container.registerSingleton(
    'AuthRepository',
    () => shouldUseMockData ? new MockAuthRepository() : new AuthRepository()
  );

  // Register application services
  container.registerSingleton(
    'ArticleService',
    (container) => new ArticleService(
      container.resolve('ArticleRepository')
    )
  );

  container.registerSingleton(
    'ProjectService',
    (container) => new ProjectService(
      container.resolve('ProjectRepository')
    )
  );

  // Register auth service with proper implementation
  container.registerSingleton(
    'AuthService',
    (container) => new AuthService(
      container.resolve('UserRepository'),
      container.resolve('AuthRepository')
    )
  );

  return container;
}

/**
 * Initialize container for the application
 */
export function initializeContainer(): void {
  console.log('Initializing DI Container via containerSetup.ts');
  setupContainer();
}