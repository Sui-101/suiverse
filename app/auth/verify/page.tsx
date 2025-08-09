'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Loader2, Mail } from 'lucide-react';
import Link from 'next/link';
import { authApi } from '@/src/infrastructure/api';

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [verificationState, setVerificationState] = useState<'verifying' | 'success' | 'error'>('verifying');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [mounted, setMounted] = useState(false);

  // Handle mounting and token extraction
  useEffect(() => {
    setMounted(true);
    const tokenParam = searchParams.get('token');
    setToken(tokenParam);
    
    if (!tokenParam) {
      setVerificationState('error');
      setErrorMessage('No verification token provided');
    }
  }, [searchParams]);

  useEffect(() => {
    if (!mounted || !token) return;
    
    verifyEmail();
  }, [mounted, token]);

  const verifyEmail = async () => {
    if (!token) {
      setVerificationState('error');
      setErrorMessage('No verification token provided');
      return;
    }
    
    try {
      // Call the API to verify the email token
      const response = await authApi.v1AuthVerifyEmailPost({ token });
      
      // Check if verification was successful
      if (response.data?.success) {
        setVerificationState('success');
        // Redirect to login after 3 seconds
        setTimeout(() => {
          router.push('/login?verified=true');
        }, 3000);
      } else {
        throw new Error(response.data?.message || 'Verification failed');
      }
    } catch (error: any) {
      setVerificationState('error');
      // Extract error message from response
      const errorMsg = error.response?.data?.error?.message || 
                      error.response?.data?.message || 
                      error.message || 
                      'An error occurred during verification';
      setErrorMessage(errorMsg);
    }
  };

  // Show loading state until mounted
  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-500/20 rounded-full mb-4">
            <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Loading...</h1>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full"
      >
        <div className="bg-gray-800/60 backdrop-blur-md rounded-2xl p-8 shadow-2xl border border-gray-700">
          {verificationState === 'verifying' && (
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-500/20 rounded-full mb-4">
                <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
              </div>
              <h1 className="text-2xl font-bold text-white mb-2">Verifying your email...</h1>
              <p className="text-gray-400">Please wait while we verify your email address.</p>
            </div>
          )}

          {verificationState === 'success' && (
            <div className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", duration: 0.5 }}
                className="inline-flex items-center justify-center w-16 h-16 bg-green-500/20 rounded-full mb-4"
              >
                <CheckCircle className="w-8 h-8 text-green-400" />
              </motion.div>
              <h1 className="text-2xl font-bold text-white mb-2">Email Verified!</h1>
              <p className="text-gray-400 mb-6">
                Your email has been successfully verified. You will be redirected to login shortly.
              </p>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-300"
              >
                Go to Login
              </Link>
            </div>
          )}

          {verificationState === 'error' && (
            <div className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", duration: 0.5 }}
                className="inline-flex items-center justify-center w-16 h-16 bg-red-500/20 rounded-full mb-4"
              >
                <XCircle className="w-8 h-8 text-red-400" />
              </motion.div>
              <h1 className="text-2xl font-bold text-white mb-2">Verification Failed</h1>
              <p className="text-gray-400 mb-6">{errorMessage}</p>
              
              {errorMessage.toLowerCase().includes('expired') ? (
                <div className="space-y-4">
                  <p className="text-sm text-gray-500">
                    Your verification link has expired. Please request a new one.
                  </p>
                  <Link
                    href="/auth/resend-verification"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-300"
                  >
                    <Mail className="w-4 h-4" />
                    Resend Verification Email
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  <Link
                    href="/signup"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-300"
                  >
                    Try Again
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-6 text-center"
        >
          <p className="text-sm text-gray-500">
            Having trouble?{' '}
            <Link href="/support" className="text-blue-400 hover:text-blue-300 transition-colors">
              Contact Support
            </Link>
          </p>
        </motion.div>
      </motion.div>
    </main>
  );
}

// Loading component for Suspense fallback
function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-500/20 rounded-full mb-4">
          <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">Loading...</h1>
      </div>
    </div>
  );
}

// Main export with Suspense boundary
export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <VerifyEmailContent />
    </Suspense>
  );
}