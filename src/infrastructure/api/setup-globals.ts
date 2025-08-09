// Setup global URL and URLSearchParams for generated API code
// This ensures they are available in all environments

// For browser environments, ensure these are available globally
if (typeof window !== 'undefined') {
  // Make sure URL and URLSearchParams constructors are available
  if (!window.URL || typeof window.URL !== 'function') {
    console.error('URL constructor not available in window');
  }
  if (!window.URLSearchParams || typeof window.URLSearchParams !== 'function') {
    console.error('URLSearchParams constructor not available in window');
  }
  
  // Force them to be available on the global object for the generated code
  (globalThis as any).URL = window.URL || URL;
  (globalThis as any).URLSearchParams = window.URLSearchParams || URLSearchParams;
} else if (typeof global !== 'undefined') {
  // Node.js environment (for SSR)
  try {
    const { URL: NodeURL, URLSearchParams: NodeURLSearchParams } = require('url');
    (global as any).URL = NodeURL;
    (global as any).URLSearchParams = NodeURLSearchParams;
    (globalThis as any).URL = NodeURL;
    (globalThis as any).URLSearchParams = NodeURLSearchParams;
  } catch (e) {
    console.error('Failed to load URL from Node.js url module:', e);
  }
}

// Also ensure webpack doesn't try to use its own URL module
if (typeof __webpack_require__ !== 'undefined') {
  // This is a webpack environment
  (globalThis as any).URL = URL;
  (globalThis as any).URLSearchParams = URLSearchParams;
}

export {};