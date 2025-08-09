"use client";

import { DefaultOptions, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ReactNode, useState, useEffect, useCallback, useRef } from "react";
import { SessionProvider, useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import Cookies from "js-cookie";
import { AuthProvider as BackendAuthProvider } from "@/contexts/AuthContext";
import { AuthProvider, useAuth, UserInfo } from "@/presentation/hooks/auth/useAuth";
import { ToastProvider } from '@/src/presentation/contexts/ToastContext';
import { ToastInitializer } from '@/src/presentation/components/ToastInitializer';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ProgressBar } from '@/components/ProgressBar';
import { NetworkStatus } from '@/components/NetworkStatus';
import { BackendStatus } from '@/components/BackendStatus';
import { BackendResponse } from '@/types/response';
import { healthApi } from '@/src/infrastructure/api';
import { ThemeProvider as CustomThemeProvider } from '@/contexts/ThemeContext';
import { SuiWalletProvider } from '@/contexts/WalletContext';
import { ChromeExtensionErrorHandler } from '@/components/ChromeExtensionErrorHandler';
import { DevToolsErrorHandler } from '@/components/DevToolsErrorHandler';

// Clean Architecture Providers
import { DependencyProvider } from '@/src/presentation/providers/DependencyProvider';
import { CleanAuthProvider } from '@/src/presentation/providers/CleanAuthProvider';
import { ArticleProvider } from '@/src/presentation/providers/ArticleProvider';
import { ProjectProvider } from '@/src/presentation/providers/ProjectProvider';

const Ocean3DBackground = dynamic(
  () => import("@/components/Ocean3DBackground"),
  { ssr: false }
);

export default function ClientLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isHomepage = pathname === '/';
  
  const defaultQueryOptions: DefaultOptions = {
    queries: {
      staleTime: 60 * 1000,
      gcTime: 5 * 60 * 1000,
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    },
  };
  
  const [client] = useState(() => new QueryClient({
    defaultOptions: defaultQueryOptions,
  }));
  
  return (
    <>
      <ChromeExtensionErrorHandler />
      <DevToolsErrorHandler />
      <Ocean3DBackground />
      
      <ErrorBoundary>
        <QueryClientProvider client={client}>
          <SessionProvider>
            <BackendAuthProvider>
              <AuthProvider>
                {/* Clean Architecture Providers */}
                <DependencyProvider>
                  <CleanAuthProvider>
                    <ArticleProvider>
                      <ProjectProvider>
                        <ToastProvider>
                          <ToastInitializer />
                          <AuthSyncManager>
                            <ThemeProvider attribute="class" defaultTheme="dark" forcedTheme="dark">
                              <CustomThemeProvider>
                                <SuiWalletProvider>
                                  <ProgressBar />
                                  <NetworkStatus />
                                  <BackendStatus />
                                  {!isHomepage && <Navbar />}
                                  <div className={`flex flex-col items-center flex-1 w-full min-h-screen ${isHomepage ? '' : 'pt-16'}`}>
                                    {children}
                                  </div>
                                  {!isHomepage && <Footer />}
                                </SuiWalletProvider>
                              </CustomThemeProvider>
                            </ThemeProvider>
                          </AuthSyncManager>
                        </ToastProvider>
                      </ProjectProvider>
                    </ArticleProvider>
                  </CleanAuthProvider>
                </DependencyProvider>
              </AuthProvider>
            </BackendAuthProvider>
          </SessionProvider>
        </QueryClientProvider>
      </ErrorBoundary>
    </>
  );
}

// AuthSyncManager component
function AuthSyncManager({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const { auth, setAuth } = useAuth();
  const isSyncingRef = useRef(false);
  const hasInitializedRef = useRef(false);
  const lastSyncAttemptRef = useRef<number>(0);
  const [isOnline, setIsOnline] = useState(true);
  const [isInitializing, setIsInitializing] = useState(true);

  // Constants
  const SYNC_COOLDOWN = 30 * 1000; // 30 seconds
  const STORAGE_KEYS = {
    ACCESS_TOKEN: 'authToken',
    REFRESH_TOKEN: 'refreshToken',
    USER_DATA: 'auth_user',
    LAST_SYNC: 'auth_last_sync',
    BACKEND_SESSION_VALID: 'backend_session_valid'
  } as const;

  // Monitor network status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Utility functions
  const isValidToken = (token: string | null): boolean => {
    if (!token) return false;
    try {
      // Basic JWT format check
      const parts = token.split('.');
      if (parts.length !== 3) return false;
      
      // Check if token is expired
      const payload = JSON.parse(atob(parts[1]));
      if (payload.exp && payload.exp * 1000 < Date.now()) {
        return false;
      }
      
      return true;
    } catch {
      return false;
    }
  };

  const getStoredAuth = () => {
    try {
      const accessToken = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
      const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
      const userDataStr = localStorage.getItem(STORAGE_KEYS.USER_DATA);
      const backendSessionValid = localStorage.getItem(STORAGE_KEYS.BACKEND_SESSION_VALID) === 'true';
      
      if (accessToken && refreshToken) {
        // Don't validate refresh token format as it might not be a JWT
        const isAccessTokenValid = isValidToken(accessToken);
        if (isAccessTokenValid || refreshToken) {
          return {
            accessToken,
            refreshToken,
            user: userDataStr ? JSON.parse(userDataStr) : null,
            backendSessionValid
          };
        }
      }
    } catch (error) {
      console.error('Error reading stored auth:', error);
    }
    return null;
  };

  const saveAuthToStorage = (authData: {
    accessToken: string;
    refreshToken: string;
    user: UserInfo;
  }) => {
    try {
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, authData.accessToken);
      localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, authData.refreshToken);
      localStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(authData.user));
      localStorage.setItem(STORAGE_KEYS.LAST_SYNC, Date.now().toString());
      localStorage.setItem(STORAGE_KEYS.BACKEND_SESSION_VALID, 'true');
      
      // Update cookies for API requests
      Cookies.set("authToken", authData.accessToken, { 
        sameSite: "lax",
        secure: process.env.NODE_ENV === 'production',
        expires: 7
      });
      Cookies.set("refreshToken", authData.refreshToken, { 
        sameSite: "lax", 
        secure: process.env.NODE_ENV === 'production',
        expires: 30
      });
    } catch (error) {
      console.error('Error saving auth to storage:', error);
    }
  };

  const clearAuthFromStorage = () => {
    try {
      Object.values(STORAGE_KEYS).forEach(key => {
        localStorage.removeItem(key);
      });
      Cookies.remove("authToken");
      Cookies.remove("refreshToken");
    } catch (error) {
      console.error('Error clearing auth storage:', error);
    }
  };

  // Check if backend tokens are still valid
  const validateBackendSession = useCallback(async (): Promise<boolean> => {
    if (!isOnline) return false;
    
    const storedAuth = getStoredAuth();
    if (!storedAuth?.accessToken) return false;

    try {
      // Try to get current user to validate auth
      await healthApi.healthReadyGet();
      localStorage.setItem(STORAGE_KEYS.BACKEND_SESSION_VALID, 'true');
      return true;
    } catch (error) {
      console.error('Error validating backend session:', error);
      localStorage.setItem(STORAGE_KEYS.BACKEND_SESSION_VALID, 'false');
      return false;
    }
  }, [isOnline]);

  // Determine if sync is needed
  const needsSync = useCallback((): boolean => {
    // Don't sync if offline
    if (!isOnline) return false;
    
    // Prevent spam requests
    if (isSyncingRef.current || (Date.now() - lastSyncAttemptRef.current) < SYNC_COOLDOWN) {
      return false;
    }

    // Check if we have valid backend tokens
    const storedAuth = getStoredAuth();
    if (storedAuth?.backendSessionValid && storedAuth.accessToken && storedAuth.refreshToken) {
      // We have valid backend session, no need to sync
      return false;
    }

    // Only sync if we have a valid NextAuth session but missing/invalid backend tokens
    if (status === "authenticated" && session?.accessToken) {
      // Check if stored tokens match current session
      if (storedAuth?.accessToken && session.accessToken === storedAuth.accessToken) {
        return false; // Already synced
      }
      return true; // Need to sync new session
    }

    return false;
  }, [status, session, isOnline]);

  // Sync function with retry logic
  const syncBackendTokens = useCallback(async (retryCount = 0): Promise<boolean> => {
    if (!session?.accessToken || isSyncingRef.current || !isOnline) {
      return false;
    }

    isSyncingRef.current = true;
    lastSyncAttemptRef.current = Date.now();
    
    try {
      console.log('Syncing backend tokens with Twitter session...');
      
      const response = await fetch("/api/auth/twitter/sync", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_token: session.accessToken,
          refresh_token: session.refreshToken,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Sync failed: ${response.status} - ${errorText}`);
      }

      const backendResponse = await response.json() as BackendResponse<{ 
        access_token: string; 
        refresh_token: string;
        user: UserInfo;
      }>;

      // Check if backend sync was successful
      if (!backendResponse.success || !backendResponse.data) {
        throw new Error(backendResponse.error?.message || 'Sync failed');
      }

      const { access_token, refresh_token, user } = backendResponse.data;

      // Save to storage
      saveAuthToStorage({
        accessToken: access_token,
        refreshToken: refresh_token,
        user: user
      });

      // Update auth context
      setAuth({
        accessToken: access_token,
        refreshToken: refresh_token,
        user: user 
      });
      
      console.log('Backend tokens synced successfully');
      return true;
      
    } catch (error) {
      console.error('Error syncing backend tokens:', error);
      localStorage.setItem(STORAGE_KEYS.BACKEND_SESSION_VALID, 'false');
      
      // Retry logic
      if (retryCount < 3 && isOnline) {
        console.log(`🔁 Retrying sync (attempt ${retryCount + 1}/3)...`);
        await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
        return syncBackendTokens(retryCount + 1);
      }
      
      return false;
    } finally {
      isSyncingRef.current = false;
    }
  }, [session, setAuth, isOnline]);

  // Initialize auth from storage on mount
  useEffect(() => {
    if (hasInitializedRef.current) return;
    
    const initializeAuth = async () => {
      try {
        // Small delay to let NextAuth initialize first
        await new Promise(resolve => setTimeout(resolve, 100));
        
        const storedAuth = getStoredAuth();
        
        if (storedAuth?.accessToken && storedAuth.refreshToken) {
          console.log('Restoring auth from storage...', {
            hasAccessToken: !!storedAuth.accessToken,
            hasRefreshToken: !!storedAuth.refreshToken,
            hasUser: !!storedAuth.user,
            nextAuthStatus: status
          });
          
          // Set auth immediately from storage
          setAuth({
            accessToken: storedAuth.accessToken,
            refreshToken: storedAuth.refreshToken,
            user: storedAuth.user
          });

          // Validate backend session in background
          if (isOnline) {
            validateBackendSession().then(isValid => {
              if (!isValid && storedAuth.backendSessionValid) {
                console.log('Backend session expired, will sync on next opportunity');
              } else if (isValid) {
                console.log('Backend session is still valid');
              }
            });
          }
        }
        
        hasInitializedRef.current = true;
      } catch (error) {
        console.error('Error initializing auth from storage:', error);
        hasInitializedRef.current = true;
      } finally {
        setIsInitializing(false);
      }
    };

    initializeAuth();
    
    // Fallback timeout to prevent infinite loading
    const timeoutId = setTimeout(() => {
      if (isInitializing) {
        console.warn('Auth initialization timed out');
        setIsInitializing(false);
      }
    }, 5000);
    
    return () => clearTimeout(timeoutId);
  }, [setAuth, validateBackendSession, isOnline, status, isInitializing]);

  // Sync when needed
  useEffect(() => {
    if (!hasInitializedRef.current) return;
    
    if (needsSync()) {
      syncBackendTokens();
    }
  }, [needsSync, syncBackendTokens]);

  // Handle logout (but wait for initialization first)
  useEffect(() => {
    // Don't clear auth if we're still initializing
    if (isInitializing || !hasInitializedRef.current) return;
    
    // Only clear auth if we're unauthenticated AND we don't have stored tokens
    if (status === "unauthenticated") {
      const storedAuth = getStoredAuth();
      if (!storedAuth?.accessToken) {
        console.log('User logged out, clearing all auth data');
        clearAuthFromStorage();
        setAuth({});
      } else {
        // We have stored tokens but NextAuth is unauthenticated
        // This can happen when NextAuth session expires but backend tokens are still valid
        console.log('NextAuth unauthenticated but have stored tokens, keeping backend session');
      }
    }
  }, [status, setAuth, isInitializing]);

  // Periodic validation of backend session (only when user is active)
  useEffect(() => {
    let intervalId: NodeJS.Timeout;

    const startPeriodicValidation = () => {
      intervalId = setInterval(async () => {
        if (!document.hidden && auth?.accessToken && isOnline) {
          const isValid = await validateBackendSession();
          if (!isValid) {
            console.log('Backend session validation failed');
            if (status === "authenticated" && session?.accessToken) {
              // Backend session expired but we have NextAuth session, sync again
              console.log('Have NextAuth session, re-syncing...');
              syncBackendTokens();
            } else {
              // No NextAuth session, but backend session is invalid
              console.log('No valid sessions, user needs to re-login');
              // Don't clear auth here, let the user manually logout or re-login
            }
          }
        }
      }, 5 * 60 * 1000); // Check every 5 minutes when active
    };

    // Only start validation if we have auth
    if (auth?.accessToken) {
      startPeriodicValidation();
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [auth?.accessToken, status, session, validateBackendSession, syncBackendTokens, isOnline]);

  // Show a loading state while initializing to prevent flash of unauthenticated content
  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="animate-pulse text-white">Loading...</div>
      </div>
    );
  }

  return <>{children}</>;
}