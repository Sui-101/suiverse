/**
 * Dependency Injection Container
 * 
 * IoC container for managing dependencies across the application
 */

export type ServiceIdentifier<T = any> = string | symbol | Function;
export type ServiceFactory<T = any> = (container: Container) => T;
export type ServiceInstance<T = any> = T;

export enum ServiceLifetime {
  SINGLETON = 'singleton',
  TRANSIENT = 'transient',
  SCOPED = 'scoped'
}

interface ServiceRegistration<T = any> {
  identifier: ServiceIdentifier<T>;
  factory: ServiceFactory<T>;
  lifetime: ServiceLifetime;
  instance?: ServiceInstance<T>;
  dependencies?: ServiceIdentifier[];
}

export class Container {
  private static instance: Container;
  private services = new Map<ServiceIdentifier, ServiceRegistration>();
  private scopedInstances = new Map<ServiceIdentifier, ServiceInstance>();
  private resolutionStack = new Set<ServiceIdentifier>();

  /**
   * Get singleton instance of the container
   */
  public static getInstance(): Container {
    if (!Container.instance) {
      Container.instance = new Container();
    }
    return Container.instance;
  }

  /**
   * Register a service with singleton lifetime
   */
  public registerSingleton<T>(
    identifier: ServiceIdentifier<T>,
    factory: ServiceFactory<T>,
    dependencies?: ServiceIdentifier[]
  ): this {
    return this.register(identifier, factory, ServiceLifetime.SINGLETON, dependencies);
  }

  /**
   * Register a service with transient lifetime
   */
  public registerTransient<T>(
    identifier: ServiceIdentifier<T>,
    factory: ServiceFactory<T>,
    dependencies?: ServiceIdentifier[]
  ): this {
    return this.register(identifier, factory, ServiceLifetime.TRANSIENT, dependencies);
  }

  /**
   * Register a service with scoped lifetime
   */
  public registerScoped<T>(
    identifier: ServiceIdentifier<T>,
    factory: ServiceFactory<T>,
    dependencies?: ServiceIdentifier[]
  ): this {
    return this.register(identifier, factory, ServiceLifetime.SCOPED, dependencies);
  }

  /**
   * Register a service instance directly
   */
  public registerInstance<T>(
    identifier: ServiceIdentifier<T>,
    instance: T
  ): this {
    this.services.set(identifier, {
      identifier,
      factory: () => instance,
      lifetime: ServiceLifetime.SINGLETON,
      instance
    });
    return this;
  }

  /**
   * Register a class as a service
   */
  public registerClass<T>(
    ClassConstructor: new (...args: any[]) => T,
    lifetime: ServiceLifetime = ServiceLifetime.TRANSIENT,
    dependencies?: ServiceIdentifier[]
  ): this {
    const factory: ServiceFactory<T> = (container: Container) => {
      const resolvedDependencies = dependencies?.map(dep => container.resolve(dep)) || [];
      return new ClassConstructor(...resolvedDependencies);
    };

    return this.register(ClassConstructor, factory, lifetime, dependencies);
  }

  /**
   * Resolve a service from the container
   */
  public resolve<T>(identifier: ServiceIdentifier<T>): T {
    // Check for circular dependencies
    if (this.resolutionStack.has(identifier)) {
      const stackArray = Array.from(this.resolutionStack);
      throw new Error(
        `Circular dependency detected: ${stackArray.join(' -> ')} -> ${String(identifier)}`
      );
    }

    const registration = this.services.get(identifier);
    if (!registration) {
      throw new Error(`Service ${String(identifier)} is not registered`);
    }

    this.resolutionStack.add(identifier);

    try {
      switch (registration.lifetime) {
        case ServiceLifetime.SINGLETON:
          return this.resolveSingleton(registration);

        case ServiceLifetime.SCOPED:
          return this.resolveScoped(registration);

        case ServiceLifetime.TRANSIENT:
          return this.resolveTransient(registration);

        default:
          throw new Error(`Unknown service lifetime: ${registration.lifetime}`);
      }
    } finally {
      this.resolutionStack.delete(identifier);
    }
  }

  /**
   * Check if a service is registered
   */
  public isRegistered<T>(identifier: ServiceIdentifier<T>): boolean {
    return this.services.has(identifier);
  }

  /**
   * Clear all scoped instances
   */
  public clearScope(): void {
    this.scopedInstances.clear();
  }

  /**
   * Get all registered service identifiers
   */
  public getRegisteredServices(): ServiceIdentifier[] {
    return Array.from(this.services.keys());
  }

  /**
   * Create a child container with inherited services
   */
  public createChildContainer(): Container {
    const child = new Container();
    
    // Copy all service registrations to child
    for (const [identifier, registration] of this.services) {
      child.services.set(identifier, { ...registration });
    }
    
    return child;
  }

  /**
   * Dispose of the container and cleanup resources
   */
  public dispose(): void {
    // Dispose singletons that implement IDisposable
    for (const registration of this.services.values()) {
      if (registration.instance && typeof registration.instance.dispose === 'function') {
        registration.instance.dispose();
      }
    }

    // Dispose scoped instances that implement IDisposable
    for (const instance of this.scopedInstances.values()) {
      if (instance && typeof instance.dispose === 'function') {
        instance.dispose();
      }
    }

    this.services.clear();
    this.scopedInstances.clear();
    this.resolutionStack.clear();
  }

  private register<T>(
    identifier: ServiceIdentifier<T>,
    factory: ServiceFactory<T>,
    lifetime: ServiceLifetime,
    dependencies?: ServiceIdentifier[]
  ): this {
    this.services.set(identifier, {
      identifier,
      factory,
      lifetime,
      dependencies
    });
    return this;
  }

  private resolveSingleton<T>(registration: ServiceRegistration<T>): T {
    if (!registration.instance) {
      registration.instance = registration.factory(this);
    }
    return registration.instance;
  }

  private resolveScoped<T>(registration: ServiceRegistration<T>): T {
    let instance = this.scopedInstances.get(registration.identifier);
    if (!instance) {
      instance = registration.factory(this);
      this.scopedInstances.set(registration.identifier, instance);
    }
    return instance as T;
  }

  private resolveTransient<T>(registration: ServiceRegistration<T>): T {
    return registration.factory(this);
  }
}

// Service identifiers (tokens)
export const SERVICE_IDENTIFIERS = {
  // Repositories
  USER_REPOSITORY: Symbol('UserRepository'),
  ARTICLE_REPOSITORY: Symbol('ArticleRepository'),
  PROJECT_REPOSITORY: Symbol('ProjectRepository'),
  AUTH_SESSION_REPOSITORY: Symbol('AuthSessionRepository'),
  USER_PREFERENCES_REPOSITORY: Symbol('UserPreferencesRepository'),
  BOOKMARK_REPOSITORY: Symbol('BookmarkRepository'),

  // Services
  HTTP_CLIENT: Symbol('HttpClient'),
  EVENT_DISPATCHER: Symbol('EventDispatcher'),
  WALLET_SERVICE: Symbol('WalletService'),
  AUTH_SERVICE: Symbol('AuthService'),
  API_CLIENT: Symbol('ApiClient'),
  USER_PREFERENCES_SERVICE: Symbol('UserPreferencesService'),
  BOOKMARK_SERVICE: Symbol('BookmarkService'),
  ARTICLE_SERVICE: Symbol('ArticleService'),
  PROJECT_SERVICE: Symbol('ProjectService'),

  // Use Cases
  CREATE_USER_USE_CASE: Symbol('CreateUserUseCase'),
  CONNECT_WALLET_USE_CASE: Symbol('ConnectWalletUseCase'),
  UPDATE_USER_PROFILE_USE_CASE: Symbol('UpdateUserProfileUseCase'),
  AUTHENTICATE_USER_USE_CASE: Symbol('AuthenticateUserUseCase'),

  // Mappers
  USER_MAPPER: Symbol('UserMapper'),
  ARTICLE_MAPPER: Symbol('ArticleMapper'),

  // Configuration
  CONFIG: Symbol('Config'),
  LOGGER: Symbol('Logger')
} as const;