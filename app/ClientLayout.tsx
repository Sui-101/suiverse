"use client";

import { DefaultOptions, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ReactNode, useState, useEffect, useCallback, useRef } from "react";
import { SessionProvider, useSession } from "next-auth/react";
import dynamic from "next/dynamic";
import Cookies from "js-cookie";
import { AuthProvider, useAuth, UserInfo } from "@/hooks/useAuth";
import { ToastContainer } from '@/components/toast';
import { useAnalytics } from '@/lib/analytics';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ProgressBar } from '@/components/ProgressBar';
import { NetworkStatus } from '@/components/NetworkStatus';

const VideoBackground = dynamic(
  () => import("@/components/VideoBackground"),
  { ssr: false }
);

export default function ClientLayout({ children }: { children: ReactNode }) {
  const defaultQueryOptions: DefaultOptions = {
    queries: {
      staleTime: 60 * 1000,
      cacheTime: 5 * 60 * 1000,
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    },
  };
  
  const [client] = useState(() => new QueryClient({
    defaultOptions: defaultQueryOptions,
  }));
  

  // Initialize analytics
  useAnalytics(process.env.NEXT_PUBLIC_ANALYTICS_KEY);

  return (
    <>
      <VideoBackground />
      
      <ErrorBoundary>
        <QueryClientProvider client={client}>
          <SessionProvider>
            <AuthProvider>
              <AuthSyncManager>
                <ThemeProvider attribute="class" defaultTheme="dark">
                  <ProgressBar />
                  <NetworkStatus />
                  <Navbar />
                  <main className="flex flex-col items-center flex-1 px-4 pt-20">
                    {children}
                  </main>
                  <ToastContainer />
                  <Footer />
                </ThemeProvider>
              </AuthSyncManager>
            </AuthProvider>
          </SessionProvider>
        </QueryClientProvider>
      </ErrorBoundary>
    </>
  );
}

// AuthSyncManager component (same as before)
function AuthSyncManager({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const { auth, setAuth } = useAuth();
  const isSyncingRef = useRef(false);
  const hasInitializedRef = useRef(false);
  const lastSyncAttemptRef = useRef<number>(0);
  const [isOnline, setIsOnline] = useState(true);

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
      
      if (isValidToken(accessToken) && isValidToken(refreshToken)) {
        return {
          accessToken,
          refreshToken,
          user: userDataStr ? JSON.parse(userDataStr) : null,
          backendSessionValid
        };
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
      // Make a lightweight API call to validate the token
      const response = await fetch('/api/auth/validate', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${storedAuth.accessToken}`,
        },
        credentials: 'include'
      });

      const isValid = response.ok;
      localStorage.setItem(STORAGE_KEYS.BACKEND_SESSION_VALID, isValid.toString());
      return isValid;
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
      console.log('🔄 Syncing backend tokens with Twitter session...');
      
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

      const { result } = await response.json() as {
        result: { 
          access_token: string; 
          refresh_token: string;
          user: UserInfo;
        }
      };

      const { access_token, refresh_token, user } = result;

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
        console.log(`Retrying sync (attempt ${retryCount + 1}/3)...`);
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
        const storedAuth = getStoredAuth();
        
        if (storedAuth?.accessToken && storedAuth.refreshToken) {
          console.log('Restoring auth from storage...');
          
          // Set auth immediately from storage
          setAuth({
            accessToken: storedAuth.accessToken,
            refreshToken: storedAuth.refreshToken,
            user: storedAuth.user
          });

          // Validate backend session in background
          if (storedAuth.backendSessionValid && isOnline) {
            validateBackendSession().then(isValid => {
              if (!isValid) {
                console.log('Backend session expired, will sync on next opportunity');
              }
            });
          }
        }
        
        hasInitializedRef.current = true;
      } catch (error) {
        console.error('Error initializing auth from storage:', error);
        hasInitializedRef.current = true;
      }
    };

    initializeAuth();
  }, [setAuth, validateBackendSession, isOnline]);

  // Sync when needed
  useEffect(() => {
    if (!hasInitializedRef.current) return;
    
    if (needsSync()) {
      syncBackendTokens();
    }
  }, [needsSync, syncBackendTokens]);

  // Handle logout
  useEffect(() => {
    if (status === "unauthenticated") {
      console.log('User logged out, clearing all auth data');
      clearAuthFromStorage();
      setAuth({});
      hasInitializedRef.current = false;
    }
  }, [status, setAuth]);

  // Periodic validation of backend session (only when user is active)
  useEffect(() => {
    let intervalId: NodeJS.Timeout;

    const startPeriodicValidation = () => {
      intervalId = setInterval(async () => {
        if (!document.hidden && auth?.accessToken && isOnline) {
          const isValid = await validateBackendSession();
          if (!isValid && status === "authenticated" && session?.accessToken) {
            // Backend session expired but we have NextAuth session, sync again
            console.log('Backend session expired, re-syncing...');
            syncBackendTokens();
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

  return <>{children}</>;
}