// Base URL for the backend API. Prefer the `NEXT_PUBLIC_BACKEND_URL` so it can
// be configured at runtime for both client and server code. Fallback to
// `BACKEND_URL` or localhost for local development.
export const BACKEND_BASE_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL ??
  process.env.BACKEND_URL ??
  'http://localhost:8080';

// URL where this Next.js app is hosted. Used by NextAuth. Supports overriding
// via `NEXT_PUBLIC_APP_URL` for consistency with client side code.
export const APP_BASE_URL =
  process.env.NEXTAUTH_URL ??
  process.env.NEXT_PUBLIC_APP_URL ??
  'http://localhost:3001';

// Comma separated list of admin emails. Allow overriding via env so deployments
// can easily manage the list.
export const ADMIN_EMAILS =
  process.env.NEXT_PUBLIC_ADMIN_EMAILS ??
  'contact@suiverse.org';
