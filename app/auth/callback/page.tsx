"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCleanAuth } from "@/src/presentation/hooks/useCleanAuth";
import { useSession } from "next-auth/react";
import { Loader2, CheckCircle, XCircle } from "lucide-react";
import { motion } from "framer-motion";
import { usersApi } from "@/src/infrastructure/api";
import { toast } from "@/src/presentation/utils/toast";

export default function AuthCallbackPage() {
  const { setAuth } = useCleanAuth();
  const router = useRouter();
  const { data: session, status } = useSession();
  const [message, setMessage] = useState("Processing login...");
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'success' | 'error'>('idle');

  useEffect(() => {
    if (status === "loading") {
      setMessage("Verifying account information...");
      return;
    }

    if (status === "unauthenticated") {
      setMessage("Login failed. Redirecting...");
      setTimeout(() => router.replace("/login"), 1500);
      return;
    }

    if (status === "authenticated" && session && syncStatus === 'idle') {
      handleTwitterSync();
    }
  }, [status, session, syncStatus]);

  const handleTwitterSync = async () => {
    try {
      setSyncStatus('syncing');
      setMessage("Syncing with SuiVerse...");

      console.log("=== Twitter Sync Process Started ===");
      console.log("Session object:", JSON.stringify(session, null, 2));
      console.log("Access Token from session:", session?.accessToken);
      console.log("Refresh Token from session:", session?.refreshToken);
      console.log("===================================");

      // Call the backend sync endpoint
      const response = await fetch('/api/auth/twitter/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          access_token: session?.accessToken,
          refresh_token: session?.refreshToken,
        }),
      });

      const data = await response.json();
      console.log('=== Sync Response ===');
      console.log('Response status:', response.status);
      console.log('Response data:', JSON.stringify(data, null, 2));
      console.log('====================');

      if (!response.ok) {
        // Log more details for debugging
        console.error('Sync failed with status:', response.status);
        console.error('Error details:', data);
        
        // Check if Twitter token is invalid
        if (response.status === 401 && data.code === 'INVALID_TWITTER_TOKEN') {
          console.error('=== INVALID TWITTER TOKEN - CLEARING SESSION ===');
          
          // Use the aggressive clear function
          const { clearAllAuthData } = await import('@/src/presentation/utils/clearAuth');
          await clearAllAuthData();
          
          throw new Error('Twitter authentication expired. Please login again.');
        }
        
        // Check for specific error types
        if (response.status === 500) {
          throw new Error(data.error?.message || data.message || 'Server error: Failed to sync with backend');
        } else if (response.status === 400) {
          throw new Error(data.error?.message || data.message || 'Invalid request: Please try logging in again');
        } else {
          throw new Error(data.error?.message || data.message || 'Sync failed');
        }
      }

      // Extract auth data from response
      if (data.result) {
        const authData = data.result;
        
        // Store tokens first (browser only)
        if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
          localStorage.setItem('authToken', authData.access_token || '');
          localStorage.setItem('refreshToken', authData.refresh_token || '');
        }
        
        // Fetch updated user profile from /v1/users/me using OpenAPI client
        let mergedUserProfile = authData.user;
        try {
          // Temporarily set the auth token for the API client (browser only)
          let previousToken: string | null = null;
          if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
            previousToken = localStorage.getItem('authToken');
            localStorage.setItem('authToken', authData.access_token || '');
          }
          
          try {
            const userMeResponse = await usersApi.v1UsersMeGet();
            
            if (userMeResponse.data?.success && userMeResponse.data?.data) {
              console.log('User profile from /v1/users/me:', userMeResponse.data.data);
              const profileData = userMeResponse.data.data;
              
              // Merge the profile data
              mergedUserProfile = {
                ...authData.user,
                id: profileData.id || authData.user?.id,
                username: profileData.username || authData.user?.username,
                display_name: profileData.display_name,
                bio: profileData.bio || authData.user?.bio,
                twitter_username: profileData.twitter_username || authData.user?.twitter_username,
                twitter_verified: profileData.twitter_verified,
                email: authData.user?.email || session?.user?.email || '',
                profile_image: authData.user?.profile_image || session?.user?.image || null,
                followers_count: profileData.followers_count,
                following_count: profileData.following_count,
                articles_count: profileData.articles_count,
                projects_count: profileData.projects_count,
                reputation_score: profileData.reputation_score,
                activity_score: profileData.activity_score,
                last_active_at: profileData.last_active_at
              };
            }
          } finally {
            // Restore previous token if it existed (browser only)
            if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
              if (!previousToken) {
                localStorage.setItem('authToken', authData.access_token || '');
              } else {
                localStorage.setItem('authToken', previousToken);
              }
            }
          }
        } catch (profileError) {
          console.error('Failed to fetch user profile:', profileError);
        }
        
        // Set auth state with the backend tokens and merged user info
        await setAuth({
          accessToken: authData.access_token || '',
          refreshToken: authData.refresh_token || '',
          user: {
            id: mergedUserProfile?.id || 0,
            username: mergedUserProfile?.username || '',
            email: mergedUserProfile?.email || session?.user?.email || '',
            profile: mergedUserProfile?.profile_image || session?.user?.image || null,
            role: mergedUserProfile?.role || 'member',
            provider: 'twitter',
            created_at: mergedUserProfile?.created_at || new Date().toISOString(),
            twitter_username: mergedUserProfile?.twitter_username,
            wallet_address: mergedUserProfile?.wallet_address,
            bio: mergedUserProfile?.bio,
          }
        });

        setSyncStatus('success');
        setMessage("Login successful! Redirecting...");
        toast.success("Successfully logged in with Twitter!");
        
        setTimeout(() => {
          router.replace('/profile');
        }, 1000);
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error: any) {
      console.error('Twitter sync error:', error);
      setSyncStatus('error');
      setMessage(error.message || "Failed to sync account");
      toast.error(error.message || "Failed to sync Twitter account");
      
      setTimeout(() => {
        router.replace('/login');
      }, 2000);
    }
  };

  const getStatusIcon = () => {
    if (status === "loading" || syncStatus === 'syncing') {
      return <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />;
    }
    if (syncStatus === 'success') {
      return <CheckCircle className="w-8 h-8 text-green-400" />;
    }
    if (status === "unauthenticated" || syncStatus === 'error') {
      return <XCircle className="w-8 h-8 text-red-400" />;
    }
    return null;
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative">
      {/* Background decoration */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 to-purple-900/20" />
        <div className="absolute top-0 left-0 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000" />
        <div className="absolute bottom-0 left-1/2 w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-4000" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md mx-auto"
      >
        <div className="bg-gray-900/80 backdrop-blur-xl rounded-2xl shadow-2xl p-8 border border-gray-800">
          <div className="text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="inline-flex items-center justify-center w-16 h-16 bg-blue-500/20 rounded-full mb-4"
            >
              {getStatusIcon()}
            </motion.div>

            <h1 className="text-2xl font-bold text-white mb-2">
              {status === "loading" || syncStatus === 'syncing' ? "Connecting..." : 
               syncStatus === 'success' ? "Welcome to SuiVerse!" : 
               "Connection Failed"}
            </h1>
            
            <p className="text-gray-400 mb-6">{message}</p>

            {(status === "loading" || syncStatus === 'syncing') && (
              <div className="space-y-4">
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <motion.div
                    className="bg-gradient-to-r from-blue-600 to-cyan-600 h-2 rounded-full"
                    initial={{ width: "0%" }}
                    animate={{ width: "90%" }}
                    transition={{ duration: 2, ease: "easeInOut" }}
                  />
                </div>
                
                <div className="flex justify-center space-x-1">
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" style={{ animationDelay: "0.2s" }} />
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" style={{ animationDelay: "0.4s" }} />
                </div>
              </div>
            )}

            {session?.user && syncStatus === 'syncing' && (
              <div className="mt-4 p-4 bg-gray-800/50 rounded-lg">
                <p className="text-sm text-gray-500">Authenticating as</p>
                <p className="text-blue-400 font-medium">{session.user.name || session.user.email}</p>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}