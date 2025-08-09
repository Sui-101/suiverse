'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCleanAuth } from '@/src/presentation/hooks/useCleanAuth';

export default function ProfileRedirectPage() {
  const router = useRouter();
  const { auth, isAuthenticated, isLoading } = useCleanAuth();
  const user = auth?.user;

  useEffect(() => {
    if (isLoading) return;
    
    if (!isAuthenticated || !user) {
      router.push('/login');
    } else if (user?.id) {
      // Redirect to the user's profile page with their ID
      router.replace(`/profile/${user.id}`);
    }
  }, [user, isAuthenticated, isLoading, router]);

  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500" />
    </div>
  );
}