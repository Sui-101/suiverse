"use client";

import { Suspense, useEffect, useCallback, memo } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ErrorBoundary } from "react-error-boundary";
import { Button } from "@/components/ui/button";
import DocsSection from "@/components/DocsSection";
import { useAppStore } from "@/stores/app-store";
import { AnimatePresence, motion } from "framer-motion";

const OptimizedOceanCanvas = dynamic(
  () => import("@/components/ocean/OptimizedOceanCanvas"),
  {
    ssr: false,
    loading: () => <OceanLoadingSkeleton />,
  }
);

const OceanLoadingSkeleton = memo(() => (
  <div className="absolute inset-0 bg-gradient-to-b from-[#00273a] via-[#001a2e] to-[#000a14] flex items-center justify-center">
    <div className="flex flex-col items-center space-y-4">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-cyan-500/30 rounded-full animate-pulse"></div>
        <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-cyan-400 rounded-full animate-spin"></div>
      </div>
      <p className="text-cyan-200 text-lg font-medium animate-pulse">
        Initializing Sui Universe...
      </p>
      <div className="text-sm text-cyan-300/70 text-center max-w-xs">
        Loading 3D environment and interactive nodes
      </div>
    </div>
  </div>
));


const OceanErrorFallback = memo(({ resetErrorBoundary }: { resetErrorBoundary: () => void }) => (
  <div className="absolute inset-0 bg-gradient-to-b from-red-900/20 to-red-950/40 flex items-center justify-center">
    <div className="text-center space-y-4 p-8 bg-black/60 rounded-xl border border-red-500/30">
      <h2 className="text-xl font-bold text-red-300">Ocean Loading Failed</h2>
      <p className="text-red-200">The 3D environment encountered an error.</p>
      <Button 
        onClick={resetErrorBoundary}
        variant="outline"
        className="bg-red-500/20 border-red-400 text-red-200 hover:bg-red-500/30"
      >
        Retry Ocean
      </Button>
    </div>
  </div>
));


const HeroSection = memo(() => {
  const handleStartReading = useCallback(() => {

    if (typeof window !== 'undefined' && window.analytics) {
      window.analytics.track('cta_clicked', { type: 'start_reading', location: 'hero' });
    }
  }, []);

  const handleGitHubClick = useCallback(() => {
    if (typeof window !== 'undefined' && window.analytics) {
      window.analytics.track('cta_clicked', { type: 'github', location: 'hero' });
    }
  }, []);

  return (
    <header className="absolute left-0 top-[6%] md:top-[2%] z-10 w-full flex flex-col items-center pointer-events-none">
      <motion.h1 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="mb-4 text-5xl font-extrabold tracking-tight text-white pointer-events-auto select-none md:text-6xl drop-shadow-lg"
      >
        SuiVerse
      </motion.h1>
      
      <motion.p 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
        className="max-w-xl mb-8 text-lg text-center text-gray-200 pointer-events-auto select-none md:text-2xl"
      >
        Deepest encyclopedia for Sui blockchain.
        <br className="hidden md:block" />
        Instant insight. Everything visualized.
      </motion.p>
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
        className="flex gap-4 pointer-events-auto"
      >
        <Link href="/articles" onClick={handleStartReading}>
          <Button 
            size="lg" 
            className="font-semibold text-base px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 transform hover:scale-105 transition-all duration-200 shadow-lg"
          >
            Start&nbsp;Reading
          </Button>
        </Link>
        <Link 
          href="https://github.com/B-Harvest/suiverse" 
          target="_blank" 
          rel="noopener noreferrer"
          onClick={handleGitHubClick}
        >
          <Button 
            variant="outline" 
            size="lg" 
            className="font-semibold text-base px-6 py-2.5 bg-white/10 border-white/30 text-white hover:bg-white/20 backdrop-blur-sm transform hover:scale-105 transition-all duration-200"
          >
            GitHub
          </Button>
        </Link>
      </motion.div>
    </header>
  );
});

const DocsOverlay = memo(() => {
  const { activeNodeId, setActiveNode } = useAppStore();

  const handleClose = useCallback(() => {
    setActiveNode(null);
    if (typeof window !== 'undefined' && window.analytics) {
      window.analytics.track('docs_closed', { nodeId: activeNodeId });
    }
  }, [activeNodeId, setActiveNode]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      handleClose();
    }
  }, [handleClose]);

  const handleBackdropClick = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  }, [handleClose]);

  if (!activeNodeId) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-20 flex justify-center pointer-events-none bg-black/20 backdrop-blur-sm"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="docs-title"
    >
      <motion.article
        initial={{ opacity: 0, y: 50, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 30, scale: 0.95 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="relative pointer-events-auto w-full max-w-xl md:max-w-2xl bg-gradient-to-br from-white via-sky-100 to-sky-200 rounded-3xl border border-sky-200 shadow-[0_6px_60px_rgba(0,10,40,0.24)] flex flex-col max-h-[80vh] overflow-hidden backdrop-blur-md text-gray-800"
        style={{ marginTop: "10vh", marginBottom: "6vh" }}
        onKeyDown={handleKeyDown}
        tabIndex={-1}
      >

        <button
          aria-label="Close documentation"
          className="absolute top-5 right-6 z-20 flex items-center justify-center w-10 h-10 rounded-full text-2xl text-white bg-black/40 hover:bg-sky-500/80 border border-white/10 shadow-lg backdrop-blur-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:ring-offset-2"
          onClick={handleClose}
          autoFocus
        >
          <span aria-hidden="true">×</span>
        </button>
        
        <div className="py-8 px-6 md:px-10 overflow-y-auto max-h-[70vh] scrollbar-thin">
          <Suspense fallback={
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-500"></div>
            </div>
          }>
            <DocsSection nodeId={activeNodeId} />
          </Suspense>
        </div>
      </motion.article>
    </motion.div>
  );
});

const PerformanceWarning = memo(() => {
  const { performanceMode, setPerformanceMode } = useAppStore();

  if (performanceMode === 'high') return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed top-4 right-4 z-30 bg-yellow-500/90 text-yellow-900 px-4 py-2 rounded-lg shadow-lg backdrop-blur-sm"
    >
      <p className="text-sm font-medium">
        Performance mode: {performanceMode}
        <button 
          onClick={() => setPerformanceMode('high')}
          className="ml-2 underline hover:no-underline"
        >
          Restore?
        </button>
      </p>
    </motion.div>
  );
});

export default function Page() {
  const { activeNodeId, isOceanLoading, setOceanLoading } = useAppStore();

  useEffect(() => {
    document.body.style.overflow = activeNodeId ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [activeNodeId]);

  useEffect(() => {
    const startTime = performance.now();
    
    return () => {
      const loadTime = performance.now() - startTime;
      if (typeof window !== 'undefined' && window.analytics) {
        window.analytics.track('page_load_time', { 
          page: 'home', 
          time: loadTime,
          oceanLoading: isOceanLoading 
        });
      }
    };
  }, [isOceanLoading]);

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {

      if (e.key === 'Escape' && activeNodeId) {
        useAppStore.getState().setActiveNode(null);
      }
    };

    document.addEventListener('keydown', handleGlobalKeyDown);
    return () => document.removeEventListener('keydown', handleGlobalKeyDown);
  }, [activeNodeId]);

  return (
    <main className="relative flex flex-col items-center w-full min-h-screen overflow-hidden bg-[#e0f2fe]">
      <PerformanceWarning />
      
      <ErrorBoundary
        FallbackComponent={OceanErrorFallback}
        onError={(error, errorInfo) => {
          console.error('Ocean Canvas Error:', error, errorInfo);
          if (typeof window !== 'undefined' && window.analytics) {
            window.analytics.track('ocean_error', { 
              error: error.message,
              stack: error.stack 
            });
          }
        }}
      >
        <Suspense fallback={<OceanLoadingSkeleton />}>
          <OptimizedOceanCanvas />
        </Suspense>
      </ErrorBoundary>

      <HeroSection />

      <AnimatePresence mode="wait">
        <DocsOverlay />
      </AnimatePresence>

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-white text-black px-4 py-2 rounded z-50"
      >
        Skip to main content
      </a>

      <div id="main-content" className="sr-only">
        <h1>SuiVerse - Interactive Sui Blockchain Learning Platform</h1>
        <p>
          Explore Sui blockchain concepts through immersive 3D visualization. 
          Learn about Move programming language, object models, consensus mechanisms, and more.
        </p>
      </div>
    </main>
  );
}