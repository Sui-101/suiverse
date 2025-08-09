/**
 * Base class for all mock API implementations
 * Provides common functionality for mock responses
 */

import { AxiosResponse, AxiosRequestConfig } from 'axios';

export abstract class MockApiBase {
  protected async createMockResponse<T>(
    data: T,
    status: number = 200,
    delay: number = 300
  ): Promise<AxiosResponse<T>> {
    // Simulate network delay
    await this.delay(delay);

    return {
      data,
      status,
      statusText: 'OK',
      headers: {},
      config: {} as AxiosRequestConfig,
    };
  }

  protected async createMockError(
    message: string,
    status: number = 400,
    delay: number = 300
  ): Promise<never> {
    await this.delay(delay);
    
    const error = new Error(message) as any;
    error.response = {
      status,
      data: { message, status },
    };
    
    throw error;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  protected generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  protected getCurrentTimestamp(): string {
    return new Date().toISOString();
  }
}