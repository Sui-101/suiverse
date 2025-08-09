/**
 * SuiVerse API Client
 * 
 * Comprehensive API client for the SuiVerse backend server v1.1.0
 * Based on the OpenAPI specification and documentation
 */

import { BACKEND_BASE_URL } from '@/src/infrastructure/config/AppConfig';

// Core API response types
export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  error?: {
    code: string;
    message: string;
    details?: string;
  };
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
}

export interface ErrorInfo {
  code: 'INVALID_INPUT' | 'NOT_FOUND' | 'UNAUTHORIZED' | 'FORBIDDEN' | 'CONFLICT' | 'VALIDATION_ERROR' | 'RATE_LIMITED' | 'INTERNAL_ERROR';
  message: string;
  details?: string;
}

// User types
export interface User {
  id: number;
  username: string;
  email: string;
  profile?: Image;
  role: 'user' | 'admin';
  provider: 'local' | 'twitter';
  created_at: string;
}

export interface UserBrief {
  id: number;
  username: string;
  profile?: Image;
}

export interface UserPreferences {
  user_id: number;
  theme: 'light' | 'dark' | 'auto';
  language: string;
  email_notifications: boolean;
  push_notifications: boolean;
  items_per_page: number;
  default_view: 'list' | 'grid';
}

// Bookmark types
export interface Bookmark {
  id: number;
  user_id: number;
  content_type: 'article' | 'project' | 'user';
  content_id: number;
  created_at: string;
  // Content details populated based on content_type
  article?: Article;
  project?: Project;
  user?: UserBrief;
}

// Article types
export interface Article {
  id: number;
  registrar: UserBrief;
  authors: TwitterUser[];
  title: string;
  content?: string;
  description?: string;
  link?: string;
  type: 'recommend' | 'original';
  status: 'draft' | 'published' | 'archived';
  category?: Category;
  like_count: number;
  view_count: number;
  has_liked: boolean;
  created_at: string;
  updated_at: string;
}

export interface TwitterUser {
  username: string;
  name: string;
  profile_image_url: string;
  description: string;
  verified: boolean;
}

// Project types
export interface Project {
  id: number;
  user: UserBrief;
  name: string;
  description: string;
  logo_url: string;
  website_url: string;
  status: 'pending' | 'approved' | 'rejected';
  category?: Category;
  heart_count: number;
  view_count: number;
  has_hearted: boolean;
  created_at: string;
  updated_at: string;
}

// Other types
export interface Category {
  id: number;
  name: string;
}

export interface Image {
  id: number;
  url: string;
  key: string;
  size: number;
  mime_type: string;
  created_at: string;
}

// Request types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  username: string;
  email: string;
  password: string;
}

export interface RefreshTokenRequest {
  refresh_token: string;
}

export interface CreateBookmarkRequest {
  content_type: 'article' | 'project' | 'user';
  content_id: number;
}

export interface UpdatePreferencesRequest {
  theme?: 'light' | 'dark' | 'auto';
  language?: string;
  email_notifications?: boolean;
  push_notifications?: boolean;
  items_per_page?: number;
  default_view?: 'list' | 'grid';
}

export interface CreateArticleRequest {
  title: string;
  content?: string;
  description?: string;
  link?: string;
  type: 'recommend' | 'original';
  image_id?: number;
  category_id?: number;
  author_names?: string[];
}

export interface CreateImageRequest {
  file_name: string;
  file_size: number;
  content_type: string;
}

export interface CreateImageResponse {
  id: number;
  upload_url: string;
  key: string;
  expires_at: string;
}

export interface AuthResponse {
  user: User;
  access_token: string;
  refresh_token: string;
  expires_in: number;
}

// Health check response (direct from server, not wrapped in ApiResponse)
export interface HealthCheckResponse {
  status: string;
  timestamp: string;
  version: string;
  uptime: string;
  system: {
    go_version: string;
    num_goroutine: number;
    num_cpu: number;
    memory: {
      alloc: number;
      total_alloc: number;
      sys: number;
      num_gc: number;
    };
  };
  services: {
    database: {
      status: string;
      latency: string;
    };
    redis: {
      status: string;
      latency: string;
    };
  };
}

// API Client Class
export class SuiVerseAPIClient {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string = BACKEND_BASE_URL) {
    this.baseURL = baseURL.endsWith('/') ? baseURL.slice(0, -1) : baseURL;
  }

  // Set authentication token
  setToken(token: string): void {
    this.token = token;
  }

  // Clear authentication token
  clearToken(): void {
    this.token = null;
  }

  // Get authentication token
  getToken(): string | null {
    return this.token;
  }

  // Generic request method
  protected async request<T>(
    method: string,
    path: string,
    data?: any,
    params?: Record<string, string | number | boolean>
  ): Promise<ApiResponse<T>> {
    const url = new URL(`${this.baseURL}/api${path}`);
    
    // Add query parameters
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.append(key, value.toString());
        }
      });
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // Add authorization header if token is available
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const config: RequestInit = {
      method,
      headers,
    };

    // Add body for non-GET requests
    if (data && method !== 'GET') {
      config.body = JSON.stringify(data);
    }

    try {
      const response = await fetch(url.toString(), config);
      
      if (!response.ok) {
        // Try to get error response body
        let errorMessage = `HTTP ${response.status}`;
        try {
          const errorBody = await response.json();
          errorMessage = errorBody.error?.message || errorBody.message || errorMessage;
        } catch {
          // If response is not JSON, use status text
          errorMessage = response.statusText || errorMessage;
        }
        
        return {
          success: false,
          data: {} as T,
          error: {
            code: `HTTP_${response.status}`,
            message: errorMessage,
          }
        };
      }

      const result = await response.json();
      
      // Check if response is already in ApiResponse format
      if (typeof result === 'object' && result !== null && 'success' in result) {
        return result as ApiResponse<T>;
      }
      
      // If not, wrap the result in ApiResponse format
      return {
        success: true,
        data: result as T,
        error: undefined
      };
      
    } catch (error) {
      console.error('API Request failed:', {
        method,
        path,
        url: url.toString(),
        error: error instanceof Error ? error.message : error
      });
      
      return {
        success: false,
        data: {} as T,
        error: {
          code: 'NETWORK_ERROR',
          message: error instanceof Error ? error.message : 'Network request failed',
        }
      };
    }
  }

  // Authentication endpoints
  async login(credentials: LoginRequest): Promise<ApiResponse<AuthResponse>> {
    const result = await this.request<AuthResponse>('POST', '/auth/login', credentials);
    if (result.success && result.data.access_token) {
      this.setToken(result.data.access_token);
    }
    return result;
  }

  async signup(userData: SignupRequest): Promise<ApiResponse<string>> {
    return this.request<string>('POST', '/auth/signup', userData);
  }

  async refreshToken(refreshData: RefreshTokenRequest): Promise<ApiResponse<AuthResponse>> {
    const result = await this.request<AuthResponse>('POST', '/auth/refresh', refreshData);
    if (result.success && result.data.access_token) {
      this.setToken(result.data.access_token);
    }
    return result;
  }

  async validateToken(): Promise<ApiResponse<User>> {
    return this.request<User>('GET', '/auth/validate');
  }

  // User Preferences endpoints (NEW in v1.1.0)
  async getUserPreferences(): Promise<ApiResponse<UserPreferences>> {
    return this.request<UserPreferences>('GET', '/user/preferences');
  }

  async updateUserPreferences(preferences: UpdatePreferencesRequest): Promise<ApiResponse<UserPreferences>> {
    return this.request<UserPreferences>('PATCH', '/user/preferences', preferences);
  }

  async resetUserPreferences(): Promise<ApiResponse<UserPreferences>> {
    return this.request<UserPreferences>('DELETE', '/user/preferences');
  }

  // Bookmark endpoints (NEW in v1.1.0)
  async createBookmark(bookmark: CreateBookmarkRequest): Promise<ApiResponse<Bookmark>> {
    return this.request<Bookmark>('POST', '/bookmark', bookmark);
  }

  async toggleBookmark(bookmark: CreateBookmarkRequest): Promise<ApiResponse<{ bookmarked: boolean; message: string }>> {
    return this.request<{ bookmarked: boolean; message: string }>('POST', '/bookmark/toggle', bookmark);
  }

  async removeBookmark(contentType: string, contentId: number): Promise<ApiResponse<void>> {
    return this.request<void>('DELETE', `/bookmark/${contentType}/${contentId}`);
  }

  async checkBookmarkStatus(contentType: string, contentId: number): Promise<ApiResponse<{ bookmarked: boolean }>> {
    return this.request<{ bookmarked: boolean }>('GET', `/bookmark/check/${contentType}/${contentId}`);
  }

  async getUserBookmarks(params?: {
    page?: number;
    size?: number;
    content_type?: 'article' | 'project' | 'user';
  }): Promise<ApiResponse<Bookmark[]>> {
    return this.request<Bookmark[]>('GET', '/bookmark/list', undefined, params);
  }

  // Article endpoints
  async getArticles(params?: {
    page?: number;
    size?: number;
    status?: 'published' | 'draft' | 'archived';
    category_id?: number;
  }): Promise<ApiResponse<Article[]>> {
    return this.request<Article[]>('GET', '/article/list', undefined, params);
  }

  async createArticle(article: CreateArticleRequest): Promise<ApiResponse<Article>> {
    return this.request<Article>('POST', '/article', article);
  }

  async updateArticle(id: number, article: Partial<CreateArticleRequest>): Promise<ApiResponse<Article>> {
    return this.request<Article>('PATCH', '/article', article, { id });
  }

  async likeArticle(id: number): Promise<ApiResponse<void>> {
    return this.request<void>('PUT', '/article/like', undefined, { id });
  }

  async unlikeArticle(id: number): Promise<ApiResponse<void>> {
    return this.request<void>('DELETE', '/article/like', undefined, { id });
  }

  async searchArticles(params: {
    q: string;
    status?: string;
    page?: number;
    size?: number;
  }): Promise<ApiResponse<Article[]>> {
    return this.request<Article[]>('GET', '/article/search', undefined, params);
  }

  async getArticleFeed(params?: {
    type?: string;
    page?: number;
    size?: number;
  }): Promise<ApiResponse<Article[]>> {
    return this.request<Article[]>('GET', '/article/feed', undefined, params);
  }

  async getArticleStats(): Promise<ApiResponse<any>> {
    return this.request<any>('GET', '/article/stats');
  }

  // User endpoints
  async getUserProfile(params: { id?: number; username?: string }): Promise<ApiResponse<User>> {
    return this.request<User>('GET', '/user', undefined, params);
  }

  async updateUserProfile(data: { image_id: number }): Promise<ApiResponse<User>> {
    return this.request<User>('PATCH', '/user', data);
  }

  async updateProfile(data: { 
    wallet_address?: string; 
    bio?: string; 
    twitter?: string;
    github?: string;
    website?: string;
  }): Promise<ApiResponse<User>> {
    return this.request<User>('PATCH', '/user/profile', data);
  }

  async getUserList(params?: { page?: number; size?: number }): Promise<ApiResponse<User[]>> {
    return this.request<User[]>('GET', '/user/list', undefined, params);
  }

  async searchUsers(params: { q: string; verified?: boolean }): Promise<ApiResponse<User[]>> {
    return this.request<User[]>('GET', '/user/search', undefined, params);
  }

  // Project endpoints
  async getProjects(params?: { page?: number; size?: number }): Promise<ApiResponse<Project[]>> {
    return this.request<Project[]>('GET', '/project/list', undefined, params);
  }

  async submitProjectListing(project: {
    name: string;
    description: string;
    logo_url: string;
    website_url: string;
    category_id?: number;
  }): Promise<ApiResponse<Project>> {
    return this.request<Project>('POST', '/project/listing', project);
  }

  async heartProject(id: number): Promise<ApiResponse<void>> {
    return this.request<void>('PUT', '/project/heart', undefined, { id });
  }

  // Image endpoints
  async createPresignedURL(imageData: CreateImageRequest): Promise<ApiResponse<CreateImageResponse>> {
    return this.request<CreateImageResponse>('POST', '/image', imageData);
  }

  async confirmImageUpload(id: number): Promise<ApiResponse<void>> {
    return this.request<void>('POST', `/image/${id}/confirm`);
  }

  async deleteImage(id: number): Promise<ApiResponse<void>> {
    return this.request<void>('DELETE', `/image/${id}`);
  }

  async getUserImages(params?: { page?: number; size?: number }): Promise<ApiResponse<Image[]>> {
    return this.request<Image[]>('GET', '/image/list', undefined, params);
  }

  // Points & Leaderboard endpoints
  async getPointBalance(): Promise<ApiResponse<any>> {
    return this.request<any>('GET', '/point/balance');
  }

  async getPointRecords(params?: { page?: number; size?: number }): Promise<ApiResponse<any[]>> {
    return this.request<any[]>('GET', '/point/records', undefined, params);
  }

  async getLeaderboard(params?: { limit?: number }): Promise<ApiResponse<any[]>> {
    return this.request<any[]>('GET', '/point/list', undefined, params);
  }

  // Health & Monitoring endpoints (special handling for direct responses)
  async healthCheck(): Promise<ApiResponse<HealthCheckResponse>> {
    try {
      const url = new URL(`${this.baseURL}/api/health`);
      const response = await fetch(url.toString());
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const data = await response.json() as HealthCheckResponse;
      
      // Wrap the direct response in our ApiResponse format
      return {
        success: true,
        data,
        error: undefined
      };
    } catch (error) {
      console.error('Health check failed:', error);
      return {
        success: false,
        data: {} as HealthCheckResponse,
        error: {
          code: 'HEALTH_CHECK_FAILED',
          message: error instanceof Error ? error.message : 'Health check failed',
        }
      };
    }
  }

  async readinessCheck(): Promise<ApiResponse<HealthCheckResponse>> {
    try {
      const url = new URL(`${this.baseURL}/api/health/ready`);
      const response = await fetch(url.toString());
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const data = await response.json() as HealthCheckResponse;
      
      return {
        success: true,
        data,
        error: undefined
      };
    } catch (error) {
      console.error('Readiness check failed:', error);
      return {
        success: false,
        data: {} as HealthCheckResponse,
        error: {
          code: 'READINESS_CHECK_FAILED',
          message: error instanceof Error ? error.message : 'Readiness check failed',
        }
      };
    }
  }

  async livenessCheck(): Promise<ApiResponse<HealthCheckResponse>> {
    try {
      const url = new URL(`${this.baseURL}/api/health/live`);
      const response = await fetch(url.toString());
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const data = await response.json() as HealthCheckResponse;
      
      return {
        success: true,
        data,
        error: undefined
      };
    } catch (error) {
      console.error('Liveness check failed:', error);
      return {
        success: false,
        data: {} as HealthCheckResponse,
        error: {
          code: 'LIVENESS_CHECK_FAILED',
          message: error instanceof Error ? error.message : 'Liveness check failed',
        }
      };
    }
  }

  // Helper method to upload image directly
  async uploadImage(file: File): Promise<ApiResponse<Image>> {
    // Step 1: Create presigned URL
    const presignedResponse = await this.createPresignedURL({
      file_name: file.name,
      file_size: file.size,
      content_type: file.type
    });

    if (!presignedResponse.success) {
      throw new Error(presignedResponse.error?.message || 'Failed to create presigned URL');
    }

    // Step 2: Upload to presigned URL
    const uploadResponse = await fetch(presignedResponse.data.upload_url, {
      method: 'PUT',
      body: file,
      headers: {
        'Content-Type': file.type,
      },
    });

    if (!uploadResponse.ok) {
      throw new Error('Failed to upload image');
    }

    // Step 3: Confirm upload
    await this.confirmImageUpload(presignedResponse.data.id);

    // Return the image details
    return {
      success: true,
      data: {
        id: presignedResponse.data.id,
        url: presignedResponse.data.upload_url.split('?')[0], // Remove query parameters
        key: presignedResponse.data.key,
        size: file.size,
        mime_type: file.type,
        created_at: new Date().toISOString(),
      }
    };
  }
}

// Export a default instance
export const apiClient = new SuiVerseAPIClient();

// Export helper function to get authenticated API client
export function getAuthenticatedAPIClient(token: string): SuiVerseAPIClient {
  const client = new SuiVerseAPIClient();
  client.setToken(token);
  return client;
}

// Export utility functions for token management
export function setAPIToken(token: string): void {
  apiClient.setToken(token);
}

export function clearAPIToken(): void {
  apiClient.clearToken();
}

export function getAPIToken(): string | null {
  return apiClient.getToken();
}