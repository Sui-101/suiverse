"use client";

import { useEffect } from 'react';

export function DevToolsErrorHandler() {
  useEffect(() => {
    // Prevent React DevTools from causing connection errors
    if (typeof window !== 'undefined') {
      // Create a proxy for window.__REACT_DEVTOOLS_GLOBAL_HOOK__ if it exists
      const devtools = (window as any).__REACT_DEVTOOLS_GLOBAL_HOOK__;
      
      if (devtools) {
        // Wrap the inject method to catch errors
        const originalInject = devtools.inject;
        if (originalInject) {
          devtools.inject = function(...args: any[]) {
            try {
              return originalInject.apply(devtools, args);
            } catch (error) {
              // Silently ignore devtools injection errors
              console.debug('[DevTools] Injection error caught and suppressed');
            }
          };
        }
        
        // Wrap other potentially problematic methods
        ['onCommitFiberRoot', 'onCommitFiberUnmount', 'onPostCommitFiberRoot'].forEach(method => {
          const original = devtools[method];
          if (original) {
            devtools[method] = function(...args: any[]) {
              try {
                return original.apply(devtools, args);
              } catch (error) {
                // Silently ignore errors
              }
            };
          }
        });
      }
      
      // Also handle __REACT_DEVTOOLS_GLOBAL_HOOK__ access errors
      Object.defineProperty(window, '__REACT_DEVTOOLS_GLOBAL_HOOK__', {
        get() {
          return devtools;
        },
        set(value) {
          // Ignore attempts to set the devtools hook
          console.debug('[DevTools] Attempted to set __REACT_DEVTOOLS_GLOBAL_HOOK__, ignoring');
        },
        configurable: true
      });
    }
  }, []);
  
  return null;
}