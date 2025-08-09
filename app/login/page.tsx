'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Loader2, Mail, Lock, Twitter, Trash2 } from 'lucide-react';
import { signIn } from 'next-auth/react';
import { motion } from 'framer-motion';
import { HeaderLogo } from '@/components/ui/LogoVariants';
import { useCleanAuth } from '@/src/presentation/hooks/useCleanAuth';
import { toast } from '@/src/presentation/utils/toast';
import { clearAllAuthData } from '@/src/presentation/utils/clearAuth';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string>('');
  const { login } = useCleanAuth();
  const router = useRouter();

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setApiError('');
    try {
      await login(data.email, data.password);
      toast.success('Login successful!');
      router.push('/');
    } catch (error: any) {
      const errorMessage = error.message || 'Login failed';
      setApiError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTwitterLogin = async () => {
    setIsLoading(true);
    try {
      await signIn('twitter', { callbackUrl: '/auth/callback' });
    } catch (error) {
      toast.error('Twitter login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearSession = async () => {
    setIsLoading(true);
    try {
      console.log('Clearing all sessions from login page...');
      
      // First validate if session exists
      const validateRes = await fetch('/api/auth/validate-session');
      const validateData = await validateRes.json();
      console.log('Session validation:', validateData);
      
      // Clear everything
      await clearAllAuthData();
      
      // Force clear via API
      await fetch('/api/auth/force-clear');
      
      toast.success('All sessions cleared completely');
      
      // Force page reload to clear any cached state
      setTimeout(() => {
        window.location.reload();
      }, 500);
    } catch (error) {
      console.error('Failed to clear sessions:', error);
      toast.error('Failed to clear sessions');
    } finally {
      setIsLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.5,
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="min-h-screen flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8 relative"
    >
      {/* Background decoration */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 to-purple-900/20" />
        <div className="absolute top-0 left-0 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000" />
        <div className="absolute bottom-0 left-1/2 w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-4000" />
      </div>

      <motion.div
        variants={itemVariants}
        className="max-w-md w-full space-y-8 relative z-10"
      >
        <div className="bg-gray-900/80 backdrop-blur-xl rounded-2xl shadow-2xl p-8 border border-gray-800">
          <div>
            <motion.div 
              variants={itemVariants}
              className="flex justify-center mb-6"
            >
              <HeaderLogo />
            </motion.div>
            <motion.h2 
              variants={itemVariants}
              className="text-center text-3xl font-bold text-white"
            >
              Welcome back
            </motion.h2>
            <motion.p 
              variants={itemVariants}
              className="mt-2 text-center text-sm text-gray-400"
            >
              Continue your journey in the Sui ecosystem
            </motion.p>
          </div>

          {/* Development mode test credentials */}
          {process.env.NEXT_PUBLIC_ENV === 'dev' && (
            <motion.div
              variants={itemVariants}
              className="mt-6 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg"
            >
              <p className="text-sm text-blue-400 font-medium mb-2">Test Credentials (Dev Mode)</p>
              <div className="space-y-1 text-xs text-gray-400">
                <p>Email: admin@suiverse.org</p>
                <p>Password: qwer12#$</p>
              </div>
            </motion.div>
          )}

          <motion.form 
            variants={itemVariants}
            className="mt-8 space-y-6" 
            onSubmit={form.handleSubmit(onSubmit)}
          >
            {apiError && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg"
              >
                <p className="text-sm text-red-400 font-medium">{apiError}</p>
                {apiError.toLowerCase().includes('verify your email') && (
                  <Link 
                    href="/auth/resend-verification" 
                    className="text-sm text-blue-400 hover:text-blue-300 underline mt-2 inline-block"
                  >
                    Resend verification email
                  </Link>
                )}
              </motion.div>
            )}
            
            <div className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-300">
                  Email address
                </label>
                <div className="mt-1 relative">
                  <input
                    {...form.register('email')}
                    type="email"
                    autoComplete="email"
                    className="appearance-none block w-full px-3 py-2 pl-10 border border-gray-700 rounded-lg bg-gray-800/50 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    placeholder="Enter your email"
                  />
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-gray-500" />
                  {form.formState.errors.email && (
                    <p className="mt-1 text-sm text-red-400">{form.formState.errors.email.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-300">
                  Password
                </label>
                <div className="mt-1 relative">
                  <input
                    {...form.register('password')}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    className="appearance-none block w-full px-3 py-2 pl-10 pr-10 border border-gray-700 rounded-lg bg-gray-800/50 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    placeholder="Enter your password"
                  />
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-gray-500" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-gray-500 hover:text-gray-300 transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                  {form.formState.errors.password && (
                    <p className="mt-1 text-sm text-red-400">{form.formState.errors.password.message}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="text-sm">
                <Link href="/forgot-password" className="text-blue-400 hover:text-blue-300 transition-colors">
                  Forgot your password?
                </Link>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  'Sign In'
                )}
              </button>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-700" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-gray-900 text-gray-400">Or continue with</span>
              </div>
            </div>

            {/* <div>
              <button
                type="button"
                onClick={handleTwitterLogin}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-gray-700 rounded-lg shadow-sm text-sm font-medium text-gray-300 bg-gray-800/50 hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Twitter className="h-5 w-5" />
                Continue with Twitter
              </button>
            </div> */}

            <div className="text-center">
              <span className="text-sm text-gray-400">
                Don't have an account?{' '}
                <Link
                  href="/signup"
                  className="font-medium text-blue-400 hover:text-blue-300 transition-colors"
                >
                  Sign up
                </Link>
              </span>
            </div>

            {/* Debug: Clear Session Button */}
            {/* <div className="mt-4 pt-4 border-t border-gray-700">
              <button
                type="button"
                onClick={handleClearSession}
                disabled={isLoading}
                className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-red-400 bg-red-900/20 border border-red-700 rounded-lg hover:bg-red-900/30 hover:text-red-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Clear All Sessions (Debug)
                  </>
                )}
              </button>
            </div> */}
          </motion.form>
        </div>
      </motion.div>
    </motion.div>
  );
}