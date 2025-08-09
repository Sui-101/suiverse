// Chrome Extension Error Handler
// This script prevents Chrome extension errors from causing infinite loops

(function() {
  'use strict';
  
  // Check if we're in a browser environment
  if (typeof window === 'undefined') return;
  
  // Track error occurrences
  const errorTracker = new Map();
  const ERROR_THRESHOLD = 10; // Max errors per minute
  const TIME_WINDOW = 60000; // 1 minute
  const ERROR_PATTERNS = [
    'Unchecked runtime.lastError',
    'Could not establish connection',
    'Receiving end does not exist',
    'Extension context invalidated',
    'The message port closed'
  ];
  
  const WEBGL_ERROR_PATTERNS = [
    'THREE.WebGLRenderer',
    'WebGL context could not be created',
    'BindToCurrentSequence failed',
    'Error creating WebGL context',
    'SwiftShader'
  ];
  
  // Override the native Error constructor to intercept Chrome extension errors
  const OriginalError = window.Error;
  window.Error = function(...args) {
    const error = new OriginalError(...args);
    const message = args[0] || '';
    
    // Check if this is a Chrome extension error
    if (ERROR_PATTERNS.some(pattern => message.includes(pattern))) {
      const now = Date.now();
      const errorKey = 'chrome-ext-error';
      const errorData = errorTracker.get(errorKey) || { count: 0, lastTime: now };
      
      // Reset count if time window has passed
      if (now - errorData.lastTime > TIME_WINDOW) {
        errorData.count = 0;
        errorData.lastTime = now;
      }
      
      errorData.count++;
      errorTracker.set(errorKey, errorData);
      
      // If we've hit the threshold, stop propagating these errors
      if (errorData.count > ERROR_THRESHOLD) {
        return new OriginalError('[Suppressed] ' + message);
      }
    }
    
    return error;
  };
  
  // Patch console methods to filter Chrome extension errors
  const originalConsoleError = console.error;
  const originalConsoleWarn = console.warn;
  
  console.error = function(...args) {
    const message = args.join(' ');
    // Suppress Chrome extension errors
    if (ERROR_PATTERNS.some(pattern => message.includes(pattern))) {
      return;
    }
    // Handle WebGL errors gracefully
    if (WEBGL_ERROR_PATTERNS.some(pattern => message.includes(pattern))) {
      console.info('[WebGL Info] 3D rendering unavailable, using fallback');
      return;
    }
    originalConsoleError.apply(console, args);
  };
  
  console.warn = function(...args) {
    const message = args.join(' ');
    if (!ERROR_PATTERNS.some(pattern => message.includes(pattern)) &&
        !WEBGL_ERROR_PATTERNS.some(pattern => message.includes(pattern))) {
      originalConsoleWarn.apply(console, args);
    }
  };
  
  // Handle uncaught promise rejections
  window.addEventListener('unhandledrejection', function(event) {
    const reason = event.reason?.message || event.reason || '';
    const reasonStr = reason.toString();
    if (ERROR_PATTERNS.some(pattern => reasonStr.includes(pattern)) ||
        WEBGL_ERROR_PATTERNS.some(pattern => reasonStr.includes(pattern))) {
      event.preventDefault();
    }
  });
  
  // Prevent Chrome extensions from modifying the DOM during hydration
  const originalSetAttribute = Element.prototype.setAttribute;
  const originalRemoveAttribute = Element.prototype.removeAttribute;
  
  // Track if we're in hydration phase
  let isHydrating = true;
  
  // Stop hydration tracking after a delay
  setTimeout(() => {
    isHydrating = false;
  }, 3000);
  
  // Override setAttribute to block extension attributes during hydration
  Element.prototype.setAttribute = function(name, value) {
    // Block common extension attributes during hydration
    if (isHydrating && (
      name.startsWith('data-extension-') ||
      name.startsWith('data-channel-') ||
      name === 'data-darkreader-mode' ||
      name === 'data-darkreader-scheme'
    )) {
      return;
    }
    return originalSetAttribute.call(this, name, value);
  };
  
  // Override removeAttribute to block extension modifications during hydration
  Element.prototype.removeAttribute = function(name) {
    if (isHydrating && (
      name.startsWith('data-extension-') ||
      name.startsWith('data-channel-') ||
      name === 'data-darkreader-mode' ||
      name === 'data-darkreader-scheme'
    )) {
      return;
    }
    return originalRemoveAttribute.call(this, name);
  };
  
  // Patch postMessage to add error handling
  const originalPostMessage = window.postMessage;
  window.postMessage = function(...args) {
    try {
      return originalPostMessage.apply(window, args);
    } catch (error) {
      if (!ERROR_PATTERNS.some(pattern => error.message?.includes(pattern))) {
        throw error;
      }
      // Silently ignore Chrome extension errors
    }
  };
})();