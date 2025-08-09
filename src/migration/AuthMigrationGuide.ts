/**
 * Auth Migration Guide
 * 
 * Provides guidance and utilities for migrating from legacy auth to clean architecture
 */

/**
 * Migration Steps:
 * 
 * 1. PHASE 1 - Preparation (CURRENT)
 *    - ✅ Create clean architecture auth components
 *    - ✅ Create bridge hooks for backward compatibility
 *    - ✅ Set up DI container with auth services
 *    - ✅ Create migration utilities
 * 
 * 2. PHASE 2 - Gradual Migration
 *    - Replace useAuth imports with useAuthBridge
 *    - Update AuthProvider to use clean architecture internally
 *    - Migrate API client to infrastructure layer
 *    - Update components one by one
 * 
 * 3. PHASE 3 - Full Clean Architecture
 *    - Remove legacy code
 *    - Use clean architecture hooks directly
 *    - Remove bridge layers
 *    - Update all components to use clean patterns
 */

import { useAuthBridge } from '../presentation/hooks/useAuthBridge';

/**
 * Migration utility to help transition existing components
 */
export class AuthMigrationHelper {
  /**
   * Quick migration: Replace useAuth with useAuthBridge in components
   * 
   * Before:
   * import { useAuth } from '@/presentation/hooks/auth/useAuth';
   * const { auth, setAuth, clearAuth, isAuthenticated } = useAuth();
   * 
   * After:
   * import { useAuthBridge } from '@/src/presentation/hooks/useAuthBridge';
   * const { auth, setAuth, clearAuth, isAuthenticated } = useAuthBridge();
   */
  public static getCompatibilityHook() {
    return useAuthBridge;
  }

  /**
   * Data migration: Convert legacy storage to new format if needed
   */
  public static async migrateLegacyStorage(): Promise<void> {
    if (typeof window === 'undefined') return;

    try {
      // Check if we have old format data that needs migration
      const oldAccessToken = localStorage.getItem('access_token'); // Old key
      const oldRefreshToken = localStorage.getItem('refresh_token'); // Old key
      const oldUserData = localStorage.getItem('user_data'); // Old key

      const newAccessToken = localStorage.getItem('authToken'); // New key
      const newRefreshToken = localStorage.getItem('refreshToken'); // New key
      const newUserData = localStorage.getItem('auth_user'); // New key

      // If we have old data but no new data, migrate it
      if ((oldAccessToken || oldRefreshToken || oldUserData) && 
          (!newAccessToken && !newRefreshToken && !newUserData)) {
        
        console.log('Migrating legacy auth storage...');
        
        if (oldAccessToken) {
          localStorage.setItem('authToken', oldAccessToken);
          localStorage.removeItem('access_token');
        }
        
        if (oldRefreshToken) {
          localStorage.setItem('refreshToken', oldRefreshToken);
          localStorage.removeItem('refresh_token');
        }
        
        if (oldUserData) {
          localStorage.setItem('auth_user', oldUserData);
          localStorage.removeItem('user_data');
        }
        
        console.log('Legacy auth storage migrated successfully');
      }
    } catch (error) {
      console.error('Error during legacy storage migration:', error);
    }
  }

  /**
   * Component migration helper: Provides migration checklist
   */
  public static getComponentMigrationChecklist() {
    return [
      '□ Replace useAuth import with useAuthBridge',
      '□ Verify all auth state properties still work',
      '□ Test login/logout functionality',
      '□ Test token refresh functionality',
      '□ Test component re-rendering on auth state changes',
      '□ Update any direct localStorage/cookie access to use auth state',
      '□ Test error handling',
      '□ Verify TypeScript types are correct'
    ];
  }

  /**
   * API migration helper: Guidance for migrating API calls
   */
  public static getApiMigrationGuidance() {
    return {
      before: `
// Old way - direct API calls with manual token handling
const response = await fetch('/api/user/profile', {
  headers: {
    'Authorization': \`Bearer \${auth?.accessToken}\`,
    'Content-Type': 'application/json'
  }
});
      `,
      after: `
// New way - using clean architecture API client (coming soon)
const apiClient = container.resolve<IApiClient>('IApiClient');
const userProfile = await apiClient.get<UserProfile>('/user/profile');
      `,
      transition: `
// Transition approach - keep using existing API client but with bridge
const { auth } = useAuthBridge();
const response = await fetch('/api/user/profile', {
  headers: {
    'Authorization': \`Bearer \${auth?.accessToken}\`,
    'Content-Type': 'application/json'
  }
});
      `
    };
  }
}

/**
 * Performance note: The bridge adds minimal overhead since it's just a thin wrapper
 * The clean architecture implementation uses the same browser storage mechanisms
 * as the legacy code, so there's no performance regression during migration.
 */