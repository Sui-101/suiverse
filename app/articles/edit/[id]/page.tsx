'use client';

import { useEffect, use } from 'react';
import { useRouter } from 'next/navigation';

// Redirect to new page with edit mode
export default function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const articleId = resolvedParams.id;
  
  useEffect(() => {
    // Redirect to the new page with edit mode
    router.replace(`/articles/new?edit=${articleId}`);
  }, [articleId, router]);

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500" />
    </div>
  );
}