// Auth hooks
export * from './auth/useAuth';
export * from './useCleanAuth';

// API hooks
export * from './api';

// Data hooks
export * from './data/useBookmarks';
export * from './data/useUserPreferences';
export * from './data/useCategories';
export * from './data/usePagination';
export * from './data/useUserSearch';

// Clean Architecture hooks
export * from './useCleanArticles';
export * from './useCleanProjects';
export * from './useCleanBookmarks';
export * from './useCleanUserPreferences';

// Bridge hooks
export * from './useAuthBridge';
export * from './useBookmarksBridge';
export * from './useUserPreferencesBridge';

// UI/Browser hooks
export * from './browser/useIdleTimer';

// Utility hooks
export * from './core/useDebounce';

// Wallet hooks
export * from './useConnectWallet';
export * from './useCreateUser';

// Domain-specific hooks from lib migration
export { useUpdateProfile } from './useUpdateProfile';
export type { UseUpdateProfileResult } from './useUpdateProfile';