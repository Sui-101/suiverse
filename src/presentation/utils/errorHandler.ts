/**
 * Error handler utility for consistent error messaging
 */

import { toast } from './toast';

/**
 * Extract error message and detail from various error formats
 */
export function extractErrorInfo(error: any): { message: string; detail?: string } {
  // Handle axios error response
  if (error?.response?.data) {
    const data = error.response.data;
    
    // Check for various error message formats
    const message = 
      data.message || 
      data.error?.message || 
      data.error || 
      error.message || 
      'An error occurred';
    
    // Check for detail info in various formats
    const detail = 
      data.detail?.info || 
      data.detail || 
      data.info || 
      data.error?.detail || 
      data.error?.info ||
      (data.errors && Array.isArray(data.errors) ? data.errors.join(', ') : undefined) ||
      undefined;
    
    return { message, detail };
  }
  
  // Handle regular error object with detail
  if (error?.detail?.info || error?.detail) {
    return { 
      message: error.message || 'An error occurred', 
      detail: error.detail?.info || error.detail 
    };
  }
  
  // Handle validation errors
  if (error?.errors && Array.isArray(error.errors)) {
    return {
      message: error.message || 'Validation error',
      detail: error.errors.join(', ')
    };
  }
  
  // Handle string error
  if (typeof error === 'string') {
    return { message: error, detail: undefined };
  }
  
  // Default case
  return { 
    message: error?.message || 'An unexpected error occurred', 
    detail: error?.stack ? 'See console for details' : undefined 
  };
}

/**
 * Show error toast with automatic detail extraction
 */
export function showErrorToast(error: any, defaultMessage?: string) {
  const { message, detail } = extractErrorInfo(error);
  
  // Use default message if provided and no specific message found
  const finalMessage = (message === 'An error occurred' && defaultMessage) 
    ? defaultMessage 
    : message;
  
  // Log full error to console for debugging
  console.error('Error details:', error);
  
  // Show toast with message and detail
  toast.error(finalMessage, detail);
}

/**
 * Handle API errors with consistent formatting
 */
export async function handleApiError(
  error: any, 
  context?: string,
  showToast: boolean = true
): Promise<void> {
  const { message, detail } = extractErrorInfo(error);
  
  // Create contextual message
  const contextMessage = context 
    ? `${context}: ${message}`
    : message;
  
  // Log detailed error
  console.error(`API Error${context ? ` (${context})` : ''}:`, {
    message,
    detail,
    fullError: error
  });
  
  // Show toast if requested
  if (showToast) {
    toast.error(contextMessage, detail);
  }
  
  // Rethrow for component handling if needed
  throw new Error(contextMessage);
}

/**
 * Wrap async functions with error handling
 */
export function withErrorHandling<T extends (...args: any[]) => Promise<any>>(
  fn: T,
  context?: string
): T {
  return (async (...args: Parameters<T>) => {
    try {
      return await fn(...args);
    } catch (error) {
      handleApiError(error, context);
    }
  }) as T;
}