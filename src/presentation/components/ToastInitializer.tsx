'use client';

import { useEffect } from 'react';
import { useToast } from '@/src/presentation/contexts/ToastContext';
import { setToastManager } from '@/src/infrastructure/api/interceptors/errorInterceptor';
import { setToastInstance } from '@/src/presentation/utils/toast';

/**
 * Component that initializes the toast manager for API error handling
 * This bridges the React context with the Axios interceptor and utility functions
 */
export function ToastInitializer() {
  const { showError, showSuccess, showWarning, showInfo } = useToast();

  useEffect(() => {
    // Set the toast manager in the error interceptor
    setToastManager({ showError });
    
    // Set the toast instance for utility functions
    setToastInstance({ showError, showSuccess, showWarning, showInfo });
  }, [showError, showSuccess, showWarning, showInfo]);

  return null;
}