/**
 * Fetch HTTP Client Implementation
 * 
 * HTTP client implementation using the Fetch API
 */

import { 
  IHttpClient, 
  HttpHeaders, 
  HttpRequestOptions, 
  HttpResponse 
} from './IHttpClient';
import { InfrastructureError } from '../errors/InfrastructureError';

export class FetchHttpClient implements IHttpClient {
  private baseURL: string = '';
  private defaultHeaders: HttpHeaders = {
    'Content-Type': 'application/json',
  };
  private requestInterceptors: Array<{
    onFulfilled: (config: any) => any;
    onRejected?: (error: any) => any;
  }> = [];
  private responseInterceptors: Array<{
    onFulfilled: (response: any) => any;
    onRejected?: (error: any) => any;
  }> = [];

  public setBaseURL(baseURL: string): void {
    this.baseURL = baseURL.endsWith('/') ? baseURL.slice(0, -1) : baseURL;
  }

  public setDefaultHeaders(headers: HttpHeaders): void {
    this.defaultHeaders = { ...this.defaultHeaders, ...headers };
  }

  public addRequestInterceptor(
    onFulfilled: (config: any) => any,
    onRejected?: (error: any) => any
  ): void {
    this.requestInterceptors.push({ onFulfilled, onRejected });
  }

  public addResponseInterceptor(
    onFulfilled: (response: any) => any,
    onRejected?: (error: any) => any
  ): void {
    this.responseInterceptors.push({ onFulfilled, onRejected });
  }

  public async get<T = any>(url: string, options?: HttpRequestOptions): Promise<T> {
    const response = await this.request('GET', url, undefined, options);
    return response.data;
  }

  public async post<T = any>(url: string, data?: any, options?: HttpRequestOptions): Promise<T> {
    const response = await this.request('POST', url, data, options);
    return response.data;
  }

  public async put<T = any>(url: string, data?: any, options?: HttpRequestOptions): Promise<T> {
    const response = await this.request('PUT', url, data, options);
    return response.data;
  }

  public async patch<T = any>(url: string, data?: any, options?: HttpRequestOptions): Promise<T> {
    const response = await this.request('PATCH', url, data, options);
    return response.data;
  }

  public async delete<T = any>(url: string, options?: HttpRequestOptions): Promise<T> {
    const response = await this.request('DELETE', url, undefined, options);
    return response.data;
  }

  public async head(url: string, options?: HttpRequestOptions): Promise<HttpResponse> {
    return this.request('HEAD', url, undefined, options);
  }

  private async request(
    method: string,
    url: string,
    data?: any,
    options?: HttpRequestOptions
  ): Promise<HttpResponse> {
    const fullUrl = this.buildUrl(url);
    const config = await this.buildRequestConfig(method, data, options);

    try {
      let response = await this.fetchWithRetry(fullUrl, config, options?.retries || 0);
      
      // Apply response interceptors
      for (const interceptor of this.responseInterceptors) {
        try {
          response = await interceptor.onFulfilled(response);
        } catch (error) {
          if (interceptor.onRejected) {
            response = await interceptor.onRejected(error);
          } else {
            throw error;
          }
        }
      }

      return response;
    } catch (error) {
      // Apply response error interceptors
      for (const interceptor of this.responseInterceptors) {
        if (interceptor.onRejected) {
          try {
            const result = await interceptor.onRejected(error);
            if (result) {
              return result;
            }
          } catch (interceptorError) {
            // Continue to next interceptor
          }
        }
      }
      
      throw this.handleError(error, method, url);
    }
  }

  private async buildRequestConfig(
    method: string,
    data?: any,
    options?: HttpRequestOptions
  ): Promise<RequestInit> {
    let config: RequestInit = {
      method,
      headers: {
        ...this.defaultHeaders,
        ...options?.headers,
      },
    };

    if (data !== undefined && method !== 'GET' && method !== 'HEAD') {
      if (data instanceof FormData) {
        // Remove Content-Type header for FormData to let browser set it
        delete (config.headers as any)['Content-Type'];
        config.body = data;
      } else if (typeof data === 'string') {
        config.body = data;
      } else {
        config.body = JSON.stringify(data);
      }
    }

    if (options?.timeout) {
      const controller = new AbortController();
      setTimeout(() => controller.abort(), options.timeout);
      config.signal = controller.signal;
    }

    // Apply request interceptors
    for (const interceptor of this.requestInterceptors) {
      try {
        config = await interceptor.onFulfilled(config);
      } catch (error) {
        if (interceptor.onRejected) {
          config = await interceptor.onRejected(error);
        } else {
          throw error;
        }
      }
    }

    return config;
  }

  private async fetchWithRetry(
    url: string,
    config: RequestInit,
    retries: number = 0
  ): Promise<HttpResponse> {
    let lastError: Error;

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const response = await fetch(url, config);
        const headers = this.extractHeaders(response.headers);
        
        let data: any;
        const contentType = response.headers.get('content-type');
        
        if (contentType && contentType.includes('application/json')) {
          data = await response.json();
        } else {
          data = await response.text();
        }

        if (!response.ok) {
          throw new InfrastructureError(
            'HTTP_ERROR',
            `HTTP ${response.status}: ${response.statusText}`,
            response.status,
            { data, headers }
          );
        }

        return {
          data,
          status: response.status,
          statusText: response.statusText,
          headers,
        };
      } catch (error) {
        lastError = error as Error;
        
        if (attempt < retries && this.isRetryableError(error)) {
          const delay = Math.pow(2, attempt) * 1000; // Exponential backoff
          await this.sleep(delay);
          continue;
        }
        
        break;
      }
    }

    throw lastError!;
  }

  private buildUrl(url: string): string {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    
    const path = url.startsWith('/') ? url : `/${url}`;
    return `${this.baseURL}${path}`;
  }

  private extractHeaders(headers: Headers): HttpHeaders {
    const result: HttpHeaders = {};
    headers.forEach((value, key) => {
      result[key] = value;
    });
    return result;
  }

  private isRetryableError(error: any): boolean {
    // Retry on network errors or specific HTTP status codes
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      return true; // Network error
    }
    
    if (error instanceof InfrastructureError) {
      const retryableStatusCodes = [408, 429, 500, 502, 503, 504];
      return retryableStatusCodes.includes(error.statusCode || 0);
    }
    
    return false;
  }

  private handleError(error: any, method: string, url: string): Error {
    if (error instanceof InfrastructureError) {
      return error;
    }
    
    if (error.name === 'AbortError') {
      return new InfrastructureError(
        'REQUEST_TIMEOUT',
        `Request timeout for ${method} ${url}`,
        408
      );
    }
    
    return new InfrastructureError(
      'NETWORK_ERROR',
      `Network error for ${method} ${url}: ${error.message}`,
      0,
      { originalError: error }
    );
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}