/**
 * Idle Timer Hook - Clean Architecture Version
 * 
 * Enhanced idle detection with configurable events and advanced features
 */

import { useEffect, useRef, useCallback, useState } from 'react';

export interface IdleTimerConfig {
  timeout: number;
  events?: string[];
  element?: Document | HTMLElement;
  startOnMount?: boolean;
  stopOnIdle?: boolean;
  debounce?: number;
}

export interface IdleTimerControls {
  start: () => void;
  stop: () => void;
  reset: () => void;
  pause: () => void;
  resume: () => void;
  isIdle: boolean;
  isRunning: boolean;
  isPaused: boolean;
  getRemainingTime: () => number;
  getElapsedTime: () => number;
}

const DEFAULT_EVENTS = [
  'mousedown',
  'mousemove',
  'keypress',
  'scroll',
  'touchstart',
  'click',
  'keydown',
  'wheel'
];

const DEFAULT_CONFIG: Required<IdleTimerConfig> = {
  timeout: 30 * 60 * 1000, // 30 minutes
  events: DEFAULT_EVENTS,
  element: typeof document !== 'undefined' ? document : null as any,
  startOnMount: true,
  stopOnIdle: false,
  debounce: 500
};

export function useIdleTimer(
  onIdle: () => void,
  config: Partial<IdleTimerConfig> = {}
): IdleTimerControls {
  const finalConfig = { ...DEFAULT_CONFIG, ...config };

  // State management
  const [isIdle, setIsIdle] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  // Refs for tracking
  const timeoutRef = useRef<NodeJS.Timeout>();
  const debounceTimeoutRef = useRef<NodeJS.Timeout>();
  const startTimeRef = useRef<number>(0);
  const pausedTimeRef = useRef<number>(0);
  const remainingTimeRef = useRef<number>(finalConfig.timeout);

  // Handle idle state
  const handleIdle = useCallback(() => {
    setIsIdle(true);
    onIdle();

    if (finalConfig.stopOnIdle) {
      setIsRunning(false);
    }
  }, [onIdle, finalConfig.stopOnIdle]);

  // Reset timer
  const resetTimer = useCallback(() => {
    if (!isRunning || isPaused) return;

    // Clear existing timeouts
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    // Set new timeout with debouncing
    debounceTimeoutRef.current = setTimeout(() => {
      startTimeRef.current = Date.now();
      remainingTimeRef.current = finalConfig.timeout;
      
      timeoutRef.current = setTimeout(handleIdle, finalConfig.timeout);
      
      if (isIdle) {
        setIsIdle(false);
      }
    }, finalConfig.debounce);
  }, [isRunning, isPaused, finalConfig.timeout, finalConfig.debounce, handleIdle, isIdle]);

  // Control methods
  const start = useCallback(() => {
    if (isRunning) return;

    setIsRunning(true);
    setIsPaused(false);
    setIsIdle(false);
    startTimeRef.current = Date.now();
    remainingTimeRef.current = finalConfig.timeout;

    // Set initial timeout
    timeoutRef.current = setTimeout(handleIdle, finalConfig.timeout);
  }, [isRunning, finalConfig.timeout, handleIdle]);

  const stop = useCallback(() => {
    setIsRunning(false);
    setIsPaused(false);
    setIsIdle(false);

    // Clear all timeouts
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    startTimeRef.current = 0;
    pausedTimeRef.current = 0;
    remainingTimeRef.current = finalConfig.timeout;
  }, [finalConfig.timeout]);

  const reset = useCallback(() => {
    if (!isRunning) return;

    setIsIdle(false);
    startTimeRef.current = Date.now();
    remainingTimeRef.current = finalConfig.timeout;

    // Clear and restart timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    if (!isPaused) {
      timeoutRef.current = setTimeout(handleIdle, finalConfig.timeout);
    }
  }, [isRunning, isPaused, finalConfig.timeout, handleIdle]);

  const pause = useCallback(() => {
    if (!isRunning || isPaused) return;

    setIsPaused(true);

    // Calculate remaining time
    const elapsedTime = Date.now() - startTimeRef.current;
    remainingTimeRef.current = Math.max(0, finalConfig.timeout - elapsedTime);

    // Clear timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    pausedTimeRef.current = Date.now();
  }, [isRunning, isPaused, finalConfig.timeout]);

  const resume = useCallback(() => {
    if (!isRunning || !isPaused) return;

    setIsPaused(false);
    startTimeRef.current = Date.now();

    // Resume with remaining time
    if (remainingTimeRef.current > 0) {
      timeoutRef.current = setTimeout(handleIdle, remainingTimeRef.current);
    } else {
      handleIdle();
    }
  }, [isRunning, isPaused, handleIdle]);

  // Utility methods
  const getRemainingTime = useCallback((): number => {
    if (!isRunning) return finalConfig.timeout;
    if (isPaused) return remainingTimeRef.current;

    const elapsedTime = Date.now() - startTimeRef.current;
    return Math.max(0, finalConfig.timeout - elapsedTime);
  }, [isRunning, isPaused, finalConfig.timeout]);

  const getElapsedTime = useCallback((): number => {
    if (!isRunning) return 0;
    if (isPaused) return finalConfig.timeout - remainingTimeRef.current;

    return Date.now() - startTimeRef.current;
  }, [isRunning, isPaused, finalConfig.timeout]);

  // Event handling
  useEffect(() => {
    if (!isRunning || !finalConfig.element) return;

    const events = finalConfig.events;
    
    // Add event listeners
    events.forEach(event => {
      finalConfig.element.addEventListener(event, resetTimer, { passive: true, capture: true });
    });

    return () => {
      // Remove event listeners
      events.forEach(event => {
        finalConfig.element.removeEventListener(event, resetTimer, true);
      });
    };
  }, [isRunning, finalConfig.element, finalConfig.events, resetTimer]);

  // Auto-start on mount
  useEffect(() => {
    if (finalConfig.startOnMount) {
      start();
    }

    // Cleanup on unmount
    return () => {
      stop();
    };
  }, [finalConfig.startOnMount, start, stop]);

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, []);

  return {
    start,
    stop,
    reset,
    pause,
    resume,
    isIdle,
    isRunning,
    isPaused,
    getRemainingTime,
    getElapsedTime,
  };
}

/**
 * Simple idle timer hook for backward compatibility
 */
export function useSimpleIdleTimer(
  onIdle: () => void,
  timeout: number = 30 * 60 * 1000
) {
  const { isIdle } = useIdleTimer(onIdle, { timeout });
  return isIdle;
}

/**
 * Idle timer with callback on activity
 */
export function useIdleTimerWithActivity(
  onIdle: () => void,
  onActive: () => void,
  timeout: number = 30 * 60 * 1000
): IdleTimerControls {
  const controls = useIdleTimer(onIdle, { timeout });

  // Call onActive when no longer idle
  useEffect(() => {
    if (!controls.isIdle && controls.isRunning) {
      onActive();
    }
  }, [controls.isIdle, controls.isRunning, onActive]);

  return controls;
}