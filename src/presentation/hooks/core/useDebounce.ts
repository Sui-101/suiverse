/**
 * Debounce Hook - Clean Architecture Version
 * 
 * A utility hook for debouncing values with improved performance and error handling
 */

import { useEffect, useState, useRef, useCallback } from 'react';

export interface DebounceOptions {
  delay: number;
  leading?: boolean;  // Execute immediately on first call
  trailing?: boolean; // Execute after delay (default: true)
  maxWait?: number;   // Maximum time to wait before executing
}

/**
 * Enhanced debounce hook with additional options
 */
export function useDebounce<T>(value: T, options: number | DebounceOptions): T {
  // Normalize options
  const config = typeof options === 'number' 
    ? { delay: options, trailing: true } 
    : { trailing: true, ...options };

  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  const timeoutRef = useRef<NodeJS.Timeout>();
  const maxTimeoutRef = useRef<NodeJS.Timeout>();
  const lastCallTimeRef = useRef<number>();
  const lastInvokeTimeRef = useRef<number>(0);

  const updateValue = useCallback((newValue: T) => {
    setDebouncedValue(newValue);
    lastInvokeTimeRef.current = Date.now();
  }, []);

  useEffect(() => {
    const now = Date.now();
    const timeSinceLastCall = lastCallTimeRef.current ? now - lastCallTimeRef.current : 0;
    const timeSinceLastInvoke = now - lastInvokeTimeRef.current;

    lastCallTimeRef.current = now;

    // Clear existing timeouts
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    if (maxTimeoutRef.current) {
      clearTimeout(maxTimeoutRef.current);
    }

    // Leading edge execution
    if (config.leading && timeSinceLastInvoke >= config.delay) {
      updateValue(value);
      return;
    }

    // Trailing edge execution
    if (config.trailing) {
      timeoutRef.current = setTimeout(() => {
        updateValue(value);
      }, config.delay);
    }

    // Max wait timeout
    if (config.maxWait && timeSinceLastInvoke < config.maxWait) {
      const remainingMaxWait = config.maxWait - timeSinceLastInvoke;
      maxTimeoutRef.current = setTimeout(() => {
        updateValue(value);
      }, remainingMaxWait);
    }

    // Cleanup function
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (maxTimeoutRef.current) {
        clearTimeout(maxTimeoutRef.current);
      }
    };
  }, [value, config.delay, config.leading, config.trailing, config.maxWait, updateValue]);

  return debouncedValue;
}

/**
 * Simple debounce hook for backward compatibility
 */
export function useSimpleDebounce<T>(value: T, delay: number): T {
  return useDebounce(value, { delay });
}

/**
 * Debounce callback hook - debounces function execution instead of values
 */
export function useDebounceCallback<T extends (...args: any[]) => any>(
  callback: T,
  delay: number,
  deps: React.DependencyList = []
): T {
  const timeoutRef = useRef<NodeJS.Timeout>();

  const debouncedCallback = useCallback((...args: Parameters<T>) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      callback(...args);
    }, delay);
  }, [callback, delay, ...deps]) as T;

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return debouncedCallback;
}

/**
 * Throttle hook - limits execution frequency
 */
export function useThrottle<T>(value: T, delay: number): T {
  const [throttledValue, setThrottledValue] = useState<T>(value);
  const lastExecuted = useRef<number>(0);

  useEffect(() => {
    const now = Date.now();
    const timeSinceLastExecution = now - lastExecuted.current;

    if (timeSinceLastExecution >= delay) {
      setThrottledValue(value);
      lastExecuted.current = now;
    } else {
      const timeoutId = setTimeout(() => {
        setThrottledValue(value);
        lastExecuted.current = Date.now();
      }, delay - timeSinceLastExecution);

      return () => clearTimeout(timeoutId);
    }
  }, [value, delay]);

  return throttledValue;
}

/**
 * Debounce hook with cancel functionality
 */
export function useCancellableDebounce<T>(value: T, delay: number): [T, () => void] {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  const timeoutRef = useRef<NodeJS.Timeout>();

  const cancel = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = undefined;
    }
  }, []);

  useEffect(() => {
    cancel(); // Cancel previous timeout

    timeoutRef.current = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return cancel;
  }, [value, delay, cancel]);

  return [debouncedValue, cancel];
}