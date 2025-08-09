/**
 * Toast utility for showing notifications
 * This wraps our custom toast system for easy migration
 */

let toastInstance: {
  showError: (message: string, detail?: string) => void;
  showSuccess: (message: string) => void;
  showWarning: (message: string) => void;
  showInfo: (message: string) => void;
} | null = null;

// Set the toast instance (called by ToastInitializer)
export function setToastInstance(instance: typeof toastInstance) {
  toastInstance = instance;
}

// Helper function to extract error details
function extractErrorDetails(error: any): { message: string; detail?: string } {
  // Handle axios error response
  if (error?.response?.data) {
    const data = error.response.data;
    const message = data.message || data.error?.message || error.message || 'An error occurred';
    const detail = data.detail?.info || data.detail || data.info || undefined;
    return { message, detail };
  }
  
  // Handle regular error object with detail
  if (error?.detail?.info) {
    return { message: error.message || 'An error occurred', detail: error.detail.info };
  }
  
  // Handle string or simple error
  if (typeof error === 'string') {
    return { message: error, detail: undefined };
  }
  
  return { message: error?.message || 'An error occurred', detail: undefined };
}

// Legacy toast API for compatibility
export const toast = {
  error: (message: string | any, detail?: string) => {
    if (toastInstance) {
      // If message is an error object, extract details
      if (typeof message === 'object' && message !== null) {
        const errorInfo = extractErrorDetails(message);
        toastInstance.showError(errorInfo.message, errorInfo.detail || detail);
      } else {
        toastInstance.showError(message, detail);
      }
    } else {
      console.error('Toast not initialized:', message, detail);
    }
  },
  success: (message: string) => {
    if (toastInstance) {
      toastInstance.showSuccess(message);
    } else {
      console.log('Toast not initialized:', message);
    }
  },
  warning: (message: string) => {
    if (toastInstance) {
      toastInstance.showWarning(message);
    } else {
      console.warn('Toast not initialized:', message);
    }
  },
  info: (message: string) => {
    if (toastInstance) {
      toastInstance.showInfo(message);
    } else {
      console.info('Toast not initialized:', message);
    }
  },
  loading: (message: string) => {
    if (toastInstance) {
      toastInstance.showInfo(message);
    } else {
      console.info('Toast not initialized:', message);
    }
  },
  promise: <T,>(
    promise: Promise<T>,
    msgs: {
      loading: string;
      success: string | ((data: T) => string);
      error: string | ((err: any) => string);
    }
  ) => {
    if (toastInstance) {
      toastInstance.showInfo(msgs.loading);
      promise
        .then((data) => {
          const successMsg = typeof msgs.success === 'function' ? msgs.success(data) : msgs.success;
          toastInstance?.showSuccess(successMsg);
        })
        .catch((err) => {
          const errorMsg = typeof msgs.error === 'function' ? msgs.error(err) : msgs.error;
          const errorInfo = extractErrorDetails(err);
          toastInstance?.showError(errorMsg || errorInfo.message, errorInfo.detail);
        });
    }
    return promise;
  }
};