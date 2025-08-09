/**
 * Environment Configuration
 * 
 * Centralized environment configuration and mode detection
 */

export type EnvironmentMode = 'dev' | 'staging' | 'production';

export const ENV: EnvironmentMode = (process.env.NEXT_PUBLIC_ENV as EnvironmentMode) || 'production';

export const isDevelopmentMode = () => ENV === 'dev';
export const isStagingMode = () => ENV === 'staging';
export const isProductionMode = () => ENV === 'production';

export const getEnvironmentConfig = () => ({
  mode: ENV,
  isDev: isDevelopmentMode(),
  isStaging: isStagingMode(),
  isProd: isProductionMode(),
  useMockData: isDevelopmentMode(),
  enableDebugLogs: isDevelopmentMode() || isStagingMode(),
  backendUrl: process.env.NEXT_PUBLIC_BACKEND_URL || 'https://api.suiverse.org',
});

// Development mode banner
export const showEnvironmentBanner = () => {
  if (typeof window !== 'undefined' && isDevelopmentMode()) {
    console.log(
      `%c🚀 SuiVerse Development Mode`,
      'background: #1e40af; color: white; padding: 8px 16px; border-radius: 4px; font-weight: bold;'
    );
    console.log(
      `%c📦 Using Mock Data Service - No real API calls will be made`,
      'background: #059669; color: white; padding: 4px 8px; border-radius: 4px;'
    );
    console.log('Environment Config:', getEnvironmentConfig());
  }
};

// Auto-show banner in development
if (typeof window !== 'undefined') {
  // Show banner on page load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', showEnvironmentBanner);
  } else {
    showEnvironmentBanner();
  }
}