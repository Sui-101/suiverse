/**
 * Environment Configuration
 * Single Responsibility: Managing environment variables
 */

export enum Environment {
  DEV = 'dev',
  STAGING = 'staging',
  PRODUCTION = 'production',
}

export class EnvironmentConfig {
  private static instance: EnvironmentConfig;
  private environment: Environment;

  private constructor() {
    const env = process.env.NEXT_PUBLIC_ENV || 'production';
    this.environment = this.parseEnvironment(env);
  }

  public static getInstance(): EnvironmentConfig {
    if (!EnvironmentConfig.instance) {
      EnvironmentConfig.instance = new EnvironmentConfig();
    }
    return EnvironmentConfig.instance;
  }

  private parseEnvironment(env: string): Environment {
    const normalizedEnv = env.toLowerCase().trim();
    
    switch (normalizedEnv) {
      case 'dev':
      case 'development':
        return Environment.DEV;
      case 'staging':
      case 'stage':
        return Environment.STAGING;
      case 'production':
      case 'prod':
        return Environment.PRODUCTION;
      default:
        console.warn(`Unknown environment: ${env}, defaulting to production`);
        return Environment.PRODUCTION;
    }
  }

  public getEnvironment(): Environment {
    return this.environment;
  }

  public isDevelopment(): boolean {
    return this.environment === Environment.DEV;
  }

  public isStaging(): boolean {
    return this.environment === Environment.STAGING;
  }

  public isProduction(): boolean {
    return this.environment === Environment.PRODUCTION;
  }

  public getApiUrl(): string {
    return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';
  }

  public shouldUseMockData(): boolean {
    // Check for explicit mock data flag, otherwise use real API
    const useMock = process.env.NEXT_PUBLIC_USE_MOCK_DATA;
    if (useMock !== undefined) {
      return useMock === 'true';
    }
    // Default to false - always use real API unless explicitly told to use mocks
    return false;
  }
}