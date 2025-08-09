import { AxiosError } from 'axios';

// API error response structure
export interface ApiErrorResponse {
  success: boolean;
  error?: {
    code: string;
    message: string;
  };
  message?: string;
  request_id?: string;
  timestamp?: number;
}

// Exempted endpoints that should not show error toasts
const EXEMPTED_ENDPOINTS = [
  '/auth/login',
  '/auth/signup',
  '/auth/register',
  '/auth/verify',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/auth/twitter',
  '/auth/validate',
];

// Exempted error codes that should not show toasts
const EXEMPTED_ERROR_CODES = [
  'AUTH_REQUIRED',
  'SESSION_EXPIRED',
  'TOKEN_EXPIRED',
];

// Toast manager interface to avoid circular dependencies
export interface ToastManager {
  showError: (message: string) => void;
}

let toastManager: ToastManager | null = null;

// Set the toast manager instance
export function setToastManager(manager: ToastManager) {
  toastManager = manager;
}

// Check if the error should show a toast
function shouldShowErrorToast(error: AxiosError<ApiErrorResponse>): boolean {
  // Don't show toast if no response
  if (!error.response) {
    return false;
  }

  // Check if the endpoint is exempted
  const url = error.config?.url || '';
  const isExemptedEndpoint = EXEMPTED_ENDPOINTS.some(endpoint => 
    url.includes(endpoint)
  );
  
  if (isExemptedEndpoint) {
    return false;
  }

  // Check if the error code is exempted
  const errorCode = error.response.data?.error?.code;
  if (errorCode && EXEMPTED_ERROR_CODES.includes(errorCode)) {
    return false;
  }

  // Don't show toast for 401 errors (handled separately)
  if (error.response.status === 401) {
    return false;
  }

  return true;
}

// Extract error message from response
function extractErrorMessage(error: AxiosError<ApiErrorResponse>): string {
  const response = error.response?.data;
  
  // Priority 1: Use error.message from the structured error response
  if (response?.error?.message) {
    return response.error.message;
  }
  
  // Priority 2: Use top-level message field
  if (response?.message) {
    return response.message;
  }
  
  // Priority 3: Use status-based default messages
  const status = error.response?.status;
  switch (status) {
    case 400:
      return 'Invalid request. Please check your input.';
    case 403:
      return 'You do not have permission to perform this action.';
    case 404:
      return 'The requested resource was not found.';
    case 409:
      return 'A conflict occurred with the current state.';
    case 422:
      return 'The provided data could not be processed.';
    case 429:
      return 'Too many requests. Please try again later.';
    case 500:
      return 'An internal server error occurred. Please try again.';
    case 502:
      return 'Bad gateway. Please try again later.';
    case 503:
      return 'Service temporarily unavailable. Please try again later.';
    default:
      return error.message || 'An unexpected error occurred.';
  }
}

// Handle API errors and show toast if appropriate
export function handleApiError(error: AxiosError<ApiErrorResponse>) {
  // Only process API errors with response data
  if (!error.response) {
    // Network errors
    if (error.code === 'ECONNABORTED') {
      toastManager?.showError('Request timeout. Please try again.');
    } else if (error.message === 'Network Error') {
      toastManager?.showError('Network error. Please check your connection.');
    }
    return;
  }

  // Check if we should show a toast for this error
  if (shouldShowErrorToast(error)) {
    const message = extractErrorMessage(error);
    
    // Show the error toast
    if (toastManager) {
      toastManager.showError(message);
    } else {
      // Fallback to console if toast manager not set
      console.error('API Error:', message);
    }
  }
  
  // Log the full error for debugging
  if (process.env.NODE_ENV === 'development') {
    console.error('API Error Details:', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      data: error.response?.data,
    });
  }
}