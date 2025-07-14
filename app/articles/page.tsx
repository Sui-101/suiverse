import { Suspense } from 'react';
import ArticleDashboard from '@/components/articles/ArticleDashboard';

export const metadata = {
  title: 'Articles | SuiVerse',
  description: 'Explore curated articles about the Sui blockchain ecosystem',
};

export default function ArticlesPage() {
  return (
    <main className="min-h-screen pt-20">
      <Suspense fallback={<ArticlePageSkeleton />}>
        <ArticleDashboard />
      </Suspense>
    </main>
  );
}

function ArticlePageSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="animate-pulse">
        <div className="h-12 bg-gray-200 rounded w-1/4 mb-8" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-gray-200 rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  );
}
