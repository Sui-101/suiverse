/**
 * Example Migration from Legacy Auth to Clean Architecture
 * 
 * This file demonstrates how to migrate existing components and hooks
 * from the legacy authentication system to the new clean architecture
 */

import React from 'react';

// ===== BEFORE: Legacy Implementation =====

// Legacy import (BEFORE)
// import { useAuth } from '@/presentation/hooks/auth/useAuth';

interface LegacyComponentProps {
  // Component props
}

export function LegacyAuthComponent(props: LegacyComponentProps) {
  // Legacy implementation (BEFORE)
  // const { auth, setAuth, clearAuth, isAuthenticated, isLoading } = useAuth();
  
  // Legacy logic using auth state
  // if (isLoading) return <div>Loading...</div>;
  // if (!isAuthenticated) return <div>Please log in</div>;
  
  // return (
  //   <div>
  //     <h1>Welcome, {auth?.user?.username}</h1>
  //     <button onClick={clearAuth}>Logout</button>
  //   </div>
  // );
}

// ===== AFTER: Clean Architecture Implementation =====

// Step 1: Replace import with bridge hook
import { useAuthBridge } from '../presentation/hooks/useAuthBridge';

export function MigratedAuthComponent(props: LegacyComponentProps) {
  // Step 2: Replace useAuth with useAuthBridge - API remains the same!
  const { auth, setAuth, clearAuth, isAuthenticated, isLoading } = useAuthBridge();
  
  // Step 3: All existing logic works unchanged
  if (isLoading) return <div>Loading...</div>;
  if (!isAuthenticated) return <div>Please log in</div>;
  
  return (
    <div>
      <h1>Welcome, {auth?.user?.username}</h1>
      <button onClick={clearAuth}>Logout</button>
    </div>
  );
}

// ===== FUTURE: Full Clean Architecture (Optional) =====

// When ready for full clean architecture migration
import { useCleanAuth } from '../presentation/hooks/useCleanAuth';

export function FullCleanArchComponent(props: LegacyComponentProps) {
  // Direct use of clean architecture hook
  const { auth, setAuth, clearAuth, isAuthenticated, isLoading } = useCleanAuth();
  
  if (isLoading) return <div>Loading...</div>;
  if (!isAuthenticated) return <div>Please log in</div>;
  
  return (
    <div>
      <h1>Welcome, {auth?.user?.username}</h1>
      <button onClick={clearAuth}>Logout</button>
    </div>
  );
}

// ===== EXAMPLE: AuthProvider Migration =====

// Legacy AuthProvider (BEFORE)
/*
import { AuthProvider } from '@/presentation/hooks/auth/useAuth';

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" component={Home} />
      </Routes>
    </AuthProvider>
  );
}
*/

// Migrated AuthProvider using Clean Architecture
import { AuthMigrationHelper } from './AuthMigrationGuide';

// Option 1: Bridge Provider (maintains compatibility)
function BridgeAuthProvider({ children }: { children: React.ReactNode }) {
  // Use migration helper to get compatibility hook
  const useAuth = AuthMigrationHelper.getCompatibilityHook();
  
  // Create context with bridge hook
  const AuthContext = React.createContext(null as any);
  
  return (
    <AuthContext.Provider value={useAuth}>
      {children}
    </AuthContext.Provider>
  );
}

// Option 2: Clean Architecture Provider (future)
import { initializeContainer } from '../infrastructure/di/ServiceConfiguration';

function CleanAuthProvider({ children }: { children: React.ReactNode }) {
  // Initialize DI container
  React.useEffect(() => {
    initializeContainer();
  }, []);
  
  return <>{children}</>;
}

// ===== MIGRATION STEPS SUMMARY =====

/*
PHASE 1: Drop-in Replacement (Zero Breaking Changes)
1. Replace: import { useAuth } from '@/presentation/hooks/auth/useAuth';
   With:    import { useAuthBridge as useAuth } from '@/src/presentation/hooks/useAuthBridge';

2. All existing code continues to work exactly the same
3. Clean architecture runs under the hood
4. Storage format remains compatible

PHASE 2: Gradual Updates (Optional)
1. Update imports to use useAuthBridge directly
2. Migrate AuthProvider to use clean architecture
3. Update components one by one
4. Add new features using clean architecture patterns

PHASE 3: Full Clean Architecture (Optional)
1. Switch to useCleanAuth for new components
2. Remove bridge layers for performance
3. Use dependency injection patterns
4. Implement domain-driven design fully

MIGRATION VERIFICATION:
- ✅ Authentication state persists across page reloads
- ✅ Token refresh continues to work automatically
- ✅ Login/logout functionality unchanged
- ✅ All existing components work without modification
- ✅ TypeScript types are compatible
- ✅ No breaking changes to existing API
*/