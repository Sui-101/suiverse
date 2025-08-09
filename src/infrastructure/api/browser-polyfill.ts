// Browser polyfill for URL and URLSearchParams
// This ensures the native browser implementations are available globally

// In browser environments, make sure URL and URLSearchParams are available globally
if (typeof window !== 'undefined') {
  // Ensure they're available on window
  if (!window.URL && typeof URL !== 'undefined') {
    (window as any).URL = URL;
  }
  if (!window.URLSearchParams && typeof URLSearchParams !== 'undefined') {
    (window as any).URLSearchParams = URLSearchParams;
  }
  
  // Also make them available on globalThis for the generated code
  if (typeof globalThis !== 'undefined') {
    (globalThis as any).URL = window.URL || URL;
    (globalThis as any).URLSearchParams = window.URLSearchParams || URLSearchParams;
  }
}

// Export URL and URLSearchParams so they can be used by the generated code
export { URL, URLSearchParams };