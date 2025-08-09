"use client";

import { useEffect } from 'react';

export function ChromeExtensionErrorHandler() {
  useEffect(() => {
    // Store original console methods
    const originalError = console.error;
    const originalWarn = console.warn;
    
    // Track error occurrences
    const errorCounts = new Map<string, { count: number; lastTime: number }>();
    const ERROR_THRESHOLD = 5; // Max errors per minute
    const TIME_WINDOW = 60000; // 1 minute
    
    // Override console.error to filter out Chrome extension errors
    console.error = function(...args: any[]) {
      const errorString = args.join(' ');
      
      // Check if it's the Chrome extension error
      if (errorString.includes('Unchecked runtime.lastError') || 
          errorString.includes('Could not establish connection') ||
          errorString.includes('Receiving end does not exist')) {
        
        // Rate limit these errors
        const now = Date.now();
        const errorKey = 'chrome-extension-error';
        const errorData = errorCounts.get(errorKey) || { count: 0, lastTime: now };
        
        // Reset count if time window has passed
        if (now - errorData.lastTime > TIME_WINDOW) {
          errorData.count = 0;
          errorData.lastTime = now;
        }
        
        errorData.count++;
        errorCounts.set(errorKey, errorData);
        
        // Only log if under threshold
        if (errorData.count <= ERROR_THRESHOLD) {
          originalError.apply(console, ['[Suppressed Chrome Extension Error]', ...args]);
        }
        
        return; // Don't propagate the error
      }
      
      // Call original console.error for other errors
      originalError.apply(console, args);
    };
    
    // Override console.warn for similar errors
    console.warn = function(...args: any[]) {
      const warnString = args.join(' ');
      
      if (warnString.includes('Unchecked runtime.lastError') || 
          warnString.includes('Could not establish connection')) {
        return; // Suppress these warnings
      }
      
      originalWarn.apply(console, args);
    };
    
    // Handle unhandled promise rejections
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      if (event.reason?.message?.includes('Could not establish connection') ||
          event.reason?.message?.includes('Unchecked runtime.lastError')) {
        event.preventDefault(); // Prevent the default error handling
      }
    };
    
    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    
    // Cleanup
    return () => {
      console.error = originalError;
      console.warn = originalWarn;
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, []);
  
  return null;
}