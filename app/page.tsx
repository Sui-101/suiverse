import { Suspense } from 'react';
import HeroSection from '@/components/home/HeroSection';
import FeaturedArticles from '@/components/home/FeaturedArticles';
import CertificationPreview from '@/components/home/CertificationPreview';
import ProjectShowcase from '@/components/home/ProjectShowcase';
import StatsSection from '@/components/home/StatsSection';

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <HeroSection />
      
      <div className="relative z-10 space-y-24 pb-24">
        <Suspense fallback={<SectionSkeleton />}>
          <FeaturedArticles />
        </Suspense>
        
        <Suspense fallback={<SectionSkeleton />}>
          <CertificationPreview />
        </Suspense>
        
        <Suspense fallback={<SectionSkeleton />}>
          <ProjectShowcase />
        </Suspense>
        
        <StatsSection />
      </div>
    </main>
  );
}

function SectionSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="animate-pulse">
        <div className="h-12 bg-gray-200 rounded w-1/3 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 bg-gray-200 rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  );
}