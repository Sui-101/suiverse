/**
 * API Client Factory
 * Creates appropriate API client based on environment configuration
 * Implements Factory Pattern following Open/Closed Principle
 */

import { IApiClient, IApiClientFactory } from '../interfaces/IApiClient';
import { EnvironmentConfig } from '../../config/EnvironmentConfig';
import { MockApiClient } from '../mock/MockApiClient';
import { RealApiClient } from '../real/RealApiClient';

export class ApiClientFactory implements IApiClientFactory {
  private static instance: ApiClientFactory;
  private environmentConfig: EnvironmentConfig;
  private apiClient: IApiClient | null = null;

  private constructor() {
    this.environmentConfig = EnvironmentConfig.getInstance();
  }

  public static getInstance(): ApiClientFactory {
    if (!ApiClientFactory.instance) {
      ApiClientFactory.instance = new ApiClientFactory();
    }
    return ApiClientFactory.instance;
  }

  public createClient(): IApiClient {
    // Return cached client if available (Singleton per environment)
    if (this.apiClient) {
      return this.apiClient;
    }

    // Create appropriate client based on environment
    if (this.environmentConfig.shouldUseMockData()) {
      console.log('🎭 Using Mock API Client (NEXT_PUBLIC_ENV=dev)');
      this.apiClient = new MockApiClient();
    } else {
      console.log('🌐 Using Real API Client');
      this.apiClient = new RealApiClient();
    }

    return this.apiClient;
  }

  /**
   * Force recreation of the API client
   * Useful for testing or when environment changes
   */
  public resetClient(): void {
    this.apiClient = null;
  }

  /**
   * Get the current environment configuration
   */
  public getEnvironmentConfig(): EnvironmentConfig {
    return this.environmentConfig;
  }
}