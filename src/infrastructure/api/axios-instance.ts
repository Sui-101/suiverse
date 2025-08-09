import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { handleApiError, ApiErrorResponse } from './interceptors/errorInterceptor';

// API response type
interface ApiError {
  message: string;
  code?: string;
  status?: number;
}

// Get API URL from environment variables
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ? 
  `${process.env.NEXT_PUBLIC_API_URL}/api` : 
  'http://localhost:8080/api';

// Create Axios instance
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - automatically add auth token
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      // IMPORTANT: Only use backend JWT for API calls, never use Twitter OAuth token
      // The backend JWT is stored in localStorage after successful Twitter OAuth sync
      
      // Check if we're in a browser environment
      if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
        // Get backend JWT from localStorage (stored after Twitter OAuth sync)
        const authToken = localStorage.getItem('authToken');
        
        if (authToken) {
          config.headers.Authorization = `Bearer ${authToken}`;
        }
      }
      
      // DO NOT fall back to NextAuth session token (Twitter OAuth token)
      // The Twitter OAuth token should only be used for Twitter API calls,
      // not for our backend API calls
    } catch (error) {
      console.error('Error getting auth token:', error);
    }
    
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor - error handling and token refresh
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorResponse>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    
    // Handle 401 error - backend JWT expired or invalid
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      console.error('=== Backend returned 401 - Authentication failed ===');
      
      // Clear all authentication data
      if (typeof window !== 'undefined') {
        // Dynamically import the clear auth utility
        import('@/src/presentation/utils/clearAuth').then(({ clearAllAuthData }) => {
          clearAllAuthData().then(() => {
            // Redirect to login after clearing
            window.location.href = '/login';
          });
        }).catch(err => {
          console.error('Failed to clear auth data:', err);
          // Fallback: just clear localStorage and redirect
          if (typeof window.localStorage !== 'undefined') {
            localStorage.removeItem('authToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('auth_user');
          }
          window.location.href = '/login';
        });
      }
    } else {
      // Handle all other errors with toast notifications
      handleApiError(error);
    }
    
    // Return the original error to preserve the axios error structure
    return Promise.reject(error);
  }
);

export default apiClient;