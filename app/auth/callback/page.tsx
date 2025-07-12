"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth, AuthState } from "@/hooks/useAuth";

export default function AuthCallbackPage() {
  const { setAuth } = useAuth();
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Processing login...');

  useEffect(() => {
    const fetchSession = async () => {
      try {
        setStatus('loading');
        setMessage('Verifying account information...');

        const res = await fetch("/api/auth/session");
        
        const data = await res.json() as AuthState

        setMessage('Connecting to Twitter...');

        if (!data.accessToken) {
          throw new Error('Login failed.');
        }

        // setAuth call to save state
        setAuth({
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
          user: data.user,
        });

        setStatus('success');
        setMessage('Login successful! Redirecting to profile...');

        // Redirect to profile page after brief success message
        setTimeout(() => {
          router.replace("/profile");
        }, 500);

      } catch (error) {
        setStatus('error');
        setMessage('An error occurred during login process.');
        console.error('Auth callback error:', error);
        
        // Redirect to home after 3 seconds
        setTimeout(() => {
          router.replace("/");
        }, 1000);
      }
    };

    fetchSession();
  }, [setAuth, router]);

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4">
      {/* Minimalist overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-indigo-50/30" />
      
      {/* Main content */}
      <div className="relative z-10 w-full max-w-sm mx-auto">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-lg border border-white/50">
          
          {/* Status icon */}
          <div className="flex justify-center mb-4">
            {status === 'loading' && (
              <div className="relative">
                <div className="w-12 h-12 rounded-full border-2 border-blue-100"></div>
                <div className="absolute inset-0 w-12 h-12 rounded-full border-2 border-blue-500 border-t-transparent animate-spin"></div>
              </div>
            )}
            
            {status === 'success' && (
              <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            )}
            
            {status === 'error' && (
              <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
            )}
          </div>

          {/* Brand & Status */}
          <div className="text-center mb-6">
            <h1 className="text-xl font-semibold text-gray-900 mb-1">
              {status === 'loading' && 'SuiVerse'}
              {status === 'success' && 'Welcome!'}
              {status === 'error' && 'Oops!'}
            </h1>
            <p className="text-gray-600 text-sm">
              {message}
            </p>
          </div>

          {/* Progress indicator for loading */}
          {status === 'loading' && (
            <div className="w-full bg-gray-100 rounded-full h-1 mb-2">
              <div className="bg-blue-500 h-1 rounded-full transition-all duration-1000 ease-out progress-bar"></div>
            </div>
          )}

          {/* Animated dots for loading */}
          {status === 'loading' && (
            <div className="flex justify-center space-x-1">
              <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse"></div>
              <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .progress-bar {
          animation: progress 2s ease-in-out infinite;
        }
        
        @keyframes progress {
          0% {
            width: 20%;
          }
          50% {
            width: 80%;
          }
          100% {
            width: 95%;
          }
        }
      `}</style>
    </div>
  );
}