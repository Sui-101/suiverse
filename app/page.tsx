'use client';

import { Suspense, useEffect, useState, useRef } from 'react';
import dynamic from 'next/dynamic';
import HeroSection from '@/components/home/HeroSection';
import FeaturedArticles from '@/components/home/FeaturedArticles';
import CertificationPreview from '@/components/home/CertificationPreview';
import ProjectShowcase from '@/components/home/ProjectShowcase';
import StatsSection from '@/components/home/StatsSection';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useCurrentUser } from '@/src/presentation/providers';
import Link from 'next/link';

// Dynamic import OceanCanvasWrapper for bottom section
const OceanCanvasWrapper = dynamic(() => import('@/components/OceanCanvasWrapper'), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 bg-gradient-to-b from-blue-950 to-black" />
  ),
});

export default function HomePage() {
  const [mounted, setMounted] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeNode, setActiveNode] = useState<any>(null);
  const [focusPos, setFocusPos] = useState<[number, number, number] | null>(null);
  const [isOceanUnlocked, setIsOceanUnlocked] = useState(false);
  const oceanSectionRef = useRef<HTMLElement>(null);
  const { isAuthenticated } = useCurrentUser();
  
  const { scrollYProgress } = useScroll();
  const oceanOpacity = useTransform(scrollYProgress, [0.7, 0.9], [0, 1]);
  const contentOpacity = useTransform(scrollYProgress, [0.8, 1], [1, 0]);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Remove modal handling as we're using tooltip now

  const handleExploreOcean = () => {
    setIsOceanUnlocked(true);
    setFocusPos([0, 0, 0]);
    // Hide navbar and footer
    const navbar = document.querySelector('nav');
    const footer = document.querySelector('footer');
    if (navbar) {
      navbar.style.display = 'none';
    }
    if (footer) {
      footer.style.display = 'none';
    }
    // Scroll to ocean section
    oceanSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleExitOcean = () => {
    setIsOceanUnlocked(false);
    // Show navbar and footer again
    const navbar = document.querySelector('nav');
    const footer = document.querySelector('footer');
    if (navbar) {
      navbar.style.display = '';
    }
    if (footer) {
      footer.style.display = '';
    }
  };


  return (
    <>
      {/* Hero section - Full Width */}
      <div className="w-full">
        <HeroSection />
      </div>
      
      {/* Content sections with seamless gradient background - Full Width */}
      <div className="relative w-full bg-gradient-to-b from-black via-[#000614] to-[#000a14]">
        <motion.div 
          style={{ opacity: contentOpacity }}
          className="relative z-10"
        >
          {/* Featured Articles - Full Width Background */}
          <div className="w-full">
            <Suspense fallback={<SectionSkeleton />}>
              <FeaturedArticles />
            </Suspense>
          </div>
          
          {/* Certification Preview - Full Width Background */}
          <div className="w-full">
            <Suspense fallback={<SectionSkeleton />}>
              <CertificationPreview />
            </Suspense>
          </div>
          
          {/* Project Showcase - Full Width Background */}
          <div className="w-full">
            <Suspense fallback={<SectionSkeleton />}>
              <ProjectShowcase />
            </Suspense>
          </div>
          
          {/* Stats Section - Full Width Background */}
          <div className="w-full pb-24">
            <StatsSection />
          </div>
        </motion.div>
      </div>
      
      {/* Ocean exploration section - Full Width */}
      <section ref={oceanSectionRef} className="relative min-h-screen w-full bg-gradient-to-b from-[#000a14] to-[#001122]">
        {/* Interactive Ocean Canvas */}
        <div className="relative h-screen">
          <motion.div 
            style={{ opacity: oceanOpacity }}
            className={`fixed inset-0 z-0 ${isOceanUnlocked ? '' : 'pointer-events-none'}`}
          >
            {mounted && (
              <OceanCanvasWrapper
                setActiveId={setActiveId}
                setActiveNode={setActiveNode}
                focusPos={focusPos}
                setFocusPos={setFocusPos}
              />
            )}
          </motion.div>
          
          {/* Gradient overlay for smooth transition - hide when ocean is unlocked */}
          {!isOceanUnlocked && (
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/40 to-transparent pointer-events-none" />
          )}
          
          {/* CTA Content - hide when ocean is unlocked */}
          {!isOceanUnlocked && (
            <div className="relative z-10 h-full flex items-center justify-center text-center px-4">
              <motion.div 
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="max-w-4xl mx-auto"
              >
                <h2 className="text-5xl md:text-7xl font-bold text-white mb-6">
                  Ready to{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">
                    Explore the Depths?
                  </span>
                </h2>
                <p className="text-xl md:text-2xl text-gray-300 mb-10">
                  Navigate through the interconnected knowledge graph of Sui blockchain
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link
                    href={isAuthenticated ? "/profile" : "/login"}
                    className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-full font-semibold hover:shadow-2xl hover:shadow-blue-500/25 transition-all duration-300 transform hover:scale-105"
                  >
                    {isAuthenticated ? "Go to Profile" : "Start Your Journey"}
                  </Link>
                  <button
                    onClick={handleExploreOcean}
                    className="inline-flex items-center gap-2 px-8 py-4 border-2 border-cyan-500/50 text-cyan-300 rounded-full font-semibold hover:bg-cyan-500/10 transition-all duration-300"
                  >
                    Explore the Ocean
                  </button>
                </div>
                
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.5 }}
                  transition={{ duration: 1, delay: 1 }}
                  className="mt-8 text-sm text-gray-500"
                >
                  Click &quot;Explore the Ocean&quot; to unlock interactive mode
                </motion.p>
              </motion.div>
            </div>
          )}
          
          {/* Exit button - show only when ocean is unlocked */}
          {isOceanUnlocked && (
            <motion.button
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              onClick={handleExitOcean}
              className="fixed top-20 right-8 z-50 px-6 py-3 bg-black/80 backdrop-blur-md border border-cyan-500/50 text-cyan-300 rounded-full hover:bg-black/90 hover:border-cyan-400 transition-all duration-300 font-medium shadow-2xl"
            >
              Exit Ocean View
            </motion.button>
          )}
        </div>
      </section>

    </>
  );
}

function SectionSkeleton() {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="animate-pulse">
          <div className="h-12 bg-gray-800/50 backdrop-blur-sm rounded w-1/3 mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 bg-gray-800/50 backdrop-blur-sm rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}