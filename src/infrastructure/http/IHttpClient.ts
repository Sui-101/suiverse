/**
 * HTTP Client Interface
 * 
 * Abstraction for HTTP communications
 */

export interface HttpHeaders {
  [key: string]: string;
}

export interface HttpRequestOptions {
  headers?: HttpHeaders;
  timeout?: number;
  retries?: number;
  retryDelay?: number;
}

export interface HttpResponse<T = any> {
  data: T;
  status: number;
  statusText: string;
  headers: HttpHeaders;
}

export interface IHttpClient {
  /**
   * GET request
   */
  get<T = any>(url: string, options?: HttpRequestOptions): Promise<T>;

  /**
   * POST request
   */
  post<T = any>(url: string, data?: any, options?: HttpRequestOptions): Promise<T>;

  /**
   * PUT request
   */
  put<T = any>(url: string, data?: any, options?: HttpRequestOptions): Promise<T>;

  /**
   * PATCH request
   */
  patch<T = any>(url: string, data?: any, options?: HttpRequestOptions): Promise<T>;

  /**
   * DELETE request
   */
  delete<T = any>(url: string, options?: HttpRequestOptions): Promise<T>;

  /**
   * HEAD request
   */
  head(url: string, options?: HttpRequestOptions): Promise<HttpResponse>;

  /**
   * Set default headers
   */
  setDefaultHeaders(headers: HttpHeaders): void;

  /**
   * Set base URL
   */
  setBaseURL(baseURL: string): void;

  /**
   * Add request interceptor
   */
  addRequestInterceptor(
    onFulfilled: (config: any) => any,
    onRejected?: (error: any) => any
  ): void;

  /**
   * Add response interceptor
   */
  addResponseInterceptor(
    onFulfilled: (response: any) => any,
    onRejected?: (error: any) => any
  ): void;
}