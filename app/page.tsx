"use client";

import { Suspense, useEffect, useCallback, memo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ErrorBoundary } from "react-error-boundary";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/stores/app-store";
import { AnimatePresence, motion } from "framer-motion";
import type { TopicNode } from "@/types/graph";

// Dynamically import OceanCanvasWrapper to avoid SSR issues
const OceanCanvasWrapper = dynamic(
  () => import("@/components/OceanCanvasWrapper"),
  {
    ssr: false,
    loading: () => <OceanLoadingSkeleton />,
  }
);

// Enhanced Loading Component
const OceanLoadingSkeleton = memo(() => (
  <div className="absolute inset-0 bg-gradient-to-b from-[#00273a] via-[#001a2e] to-[#000a14] flex items-center justify-center">
    <div className="flex flex-col items-center space-y-6">
      <div className="relative">
        <div className="w-24 h-24 border-4 border-cyan-400/30 rounded-full animate-spin"></div>
        <div className="absolute inset-0 w-24 h-24 border-4 border-transparent border-t-cyan-400 rounded-full animate-spin" 
             style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
        <div className="absolute inset-2 w-20 h-20 border-2 border-cyan-300/50 rounded-full animate-pulse"></div>
        <div className="absolute inset-4 w-16 h-16 border border-cyan-200/30 rounded-full animate-ping"></div>
      </div>
      <div className="text-center space-y-3">
        <p className="text-3xl text-cyan-200 font-bold animate-pulse">
          Initializing SuiVerse Ocean...
        </p>
        <div className="text-lg text-cyan-300/80">
          Loading Epic 3D Environment
        </div>
        <div className="text-sm text-cyan-400/60">
          Advanced graphics rendering in progress
        </div>
      </div>
    </div>
  </div>
));

// Error Fallback Component
const OceanErrorFallback = memo(({ resetErrorBoundary }: { resetErrorBoundary: () => void }) => (
  <div className="absolute inset-0 bg-gradient-to-b from-red-900/20 to-blue-900 flex items-center justify-center">
    <div className="text-center space-y-6 p-8 bg-black/70 rounded-2xl border border-red-500/40 backdrop-blur-sm max-w-md mx-4">
      <div className="text-6xl mb-4">🌊</div>
      <h2 className="text-3xl font-bold text-red-300">Ocean Loading Failed</h2>
      <p className="text-red-200 text-lg">
        The epic 3D environment couldn't initialize properly.
      </p>
      <div className="space-y-3">
        <Button 
          onClick={resetErrorBoundary}
          className="w-full bg-red-500/80 hover:bg-red-500 text-white font-semibold py-3"
        >
          Retry Ocean Loading
        </Button>
        <p className="text-sm text-red-300/70">
          Try refreshing or check your WebGL support
        </p>
      </div>
    </div>
  </div>
));

// Performance Warning Component
const PerformanceWarning = memo(() => {
  const [showWarning, setShowWarning] = useState(false);
  const [memoryUsage, setMemoryUsage] = useState(0);

  useEffect(() => {
    const checkPerformance = () => {
      if (performance.memory) {
        const usage = performance.memory.usedJSHeapSize / 1024 / 1024;
        setMemoryUsage(usage);
        
        if (usage > 200) {
          setShowWarning(true);
        }
      }
    };

    checkPerformance();
    const interval = setInterval(checkPerformance, 5000);
    return () => clearInterval(interval);
  }, []);

  if (!showWarning) return null;

  return (
    <div className="fixed top-4 right-4 z-50 bg-yellow-500/90 text-black px-4 py-3 rounded-lg shadow-2xl backdrop-blur-sm border border-yellow-400">
      <div className="text-sm font-semibold">
        High Memory Usage: {memoryUsage.toFixed(1)}MB
      </div>
      <button 
        onClick={() => setShowWarning(false)}
        className="ml-2 text-xs underline hover:no-underline"
      >
        Dismiss
      </button>
    </div>
  );
});

// Hero Section Overlay
const HeroSection = memo(() => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 2000);
    return () => clearTimeout(timer);
  }, []);

  const handleStartExploring = useCallback(() => {
    const firstNode = document.querySelector('[data-ocean-node]');
    if (firstNode) {
      (firstNode as HTMLElement).click();
    }
    
    if (typeof window !== 'undefined' && (window as any).analytics) {
      (window as any).analytics.track('hero_explore_clicked');
    }
  }, []);

  return (
    <motion.div 
      className={`absolute inset-0 flex items-center justify-center pointer-events-none z-10 transition-all duration-2000 ${isVisible ? 'opacity-100' : 'opacity-0'}`}
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: isVisible ? 1 : 0, y: isVisible ? 0 : 50 }}
      transition={{ duration: 1.5, ease: "easeOut" }}
    >
      <div className="text-center space-y-8 px-6 max-w-4xl">
        <motion.h1 
          className="text-6xl md:text-8xl lg:text-9xl font-bold text-white"
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
        >
          <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-cyan-300 bg-clip-text text-transparent drop-shadow-2xl">
            SuiVerse
          </span>
        </motion.h1>
        
        <motion.p 
          className="text-2xl md:text-4xl text-cyan-100 font-light leading-relaxed"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
        >
          Dive into the Future of Blockchain
        </motion.p>
        
        <motion.div 
          className="space-y-6 pointer-events-auto"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.2 }}
        >
          <div className="space-y-4">
            <button 
              onClick={handleStartExploring}
              className="px-12 py-5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xl font-bold rounded-full hover:from-cyan-400 hover:to-blue-500 transition-all duration-300 transform hover:scale-105 shadow-2xl backdrop-blur-sm border border-cyan-300/30"
            >
              Explore the Ocean Universe
            </button>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/articles">
                <button className="px-8 py-3 border-2 border-cyan-400 text-cyan-400 font-semibold rounded-full hover:bg-cyan-400 hover:text-blue-900 transition-all duration-300 transform hover:scale-105 backdrop-blur-sm">
                  Learn Concepts
                </button>
              </Link>
              
              <Link href="/projects">
                <button className="px-8 py-3 border-2 border-blue-400 text-blue-400 font-semibold rounded-full hover:bg-blue-400 hover:text-white transition-all duration-300 transform hover:scale-105 backdrop-blur-sm">
                  View Projects
                </button>
              </Link>
            </div>
          </div>
          
          <motion.div 
            className="text-cyan-200/80 text-lg space-y-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.8 }}
          >
            <p>Experience blockchain education like never before</p>
            <p className="text-sm text-cyan-300/60">
              Immersive 3D • Interactive Learning • Move Language • Object Models
            </p>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
});

// Docs Overlay Component
const DocsOverlay = memo(() => {
  const { activeNodeId } = useAppStore();
  
  if (!activeNodeId) return null;
  
  return (
    <motion.div
      initial={{ opacity: 0, x: 300 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 300 }}
      transition={{ duration: 0.3 }}
      className="fixed right-0 top-0 h-full w-96 bg-white/95 backdrop-blur-sm shadow-2xl z-20 overflow-y-auto"
    >
      <div className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-800">Documentation</h2>
          <button 
            onClick={() => useAppStore.getState().setActiveNode(null)}
            className="text-gray-500 hover:text-gray-800 text-2xl"
          >
            ×
          </button>
        </div>
        <div className="text-gray-600">
          Loading node documentation...
        </div>
      </div>
    </motion.div>
  );
});

// Main Page Component
export default function Page() {
  const { activeNodeId, setActiveNode } = useAppStore();
  const [activeNode, setActiveNodeState] = useState<TopicNode | null>(null);
  const [focusPos, setFocusPos] = useState<[number, number, number] | null>(null);

  // Handle body scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = activeNodeId ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [activeNodeId]);

  // Track page load performance
  useEffect(() => {
    const startTime = performance.now();
    
    return () => {
      const loadTime = performance.now() - startTime;
      if (typeof window !== 'undefined' && (window as any).analytics) {
        (window as any).analytics.track('page_load_time', { 
          page: 'home', 
          time: loadTime,
        });
      }
    };
  }, []);

  // Global keyboard shortcuts
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeNodeId) {
        setActiveNode(null);
        setActiveNodeState(null);
        setFocusPos(null);
      }
    };

    document.addEventListener('keydown', handleGlobalKeyDown);
    return () => document.removeEventListener('keydown', handleGlobalKeyDown);
  }, [activeNodeId, setActiveNode]);

  const handleSetActiveId = useCallback((id: string | null) => {
    useAppStore.getState().setActiveNode(id);
  }, []);

  const handleSetActiveNode = useCallback((node: TopicNode | null) => {
    setActiveNodeState(node);
  }, []);

  return (
    <main className="relative w-full h-screen overflow-hidden bg-[#001122]">
      <PerformanceWarning />
      
      <ErrorBoundary
        FallbackComponent={OceanErrorFallback}
        onError={(error, errorInfo) => {
          console.error('Epic Ocean Canvas Error:', error, errorInfo);
          if (typeof window !== 'undefined' && (window as any).analytics) {
            (window as any).analytics.track('ocean_error', { 
              error: error.message,
              stack: error.stack 
            });
          }
        }}
        onReset={() => {
          window.location.reload();
        }}
      >
        <Suspense fallback={<OceanLoadingSkeleton />}>
          <OceanCanvasWrapper 
            setActiveId={handleSetActiveId}
            setActiveNode={handleSetActiveNode}
            focusPos={focusPos}
            setFocusPos={setFocusPos}
          />
        </Suspense>
      </ErrorBoundary>

      <HeroSection />

      <AnimatePresence mode="wait">
        <DocsOverlay />
      </AnimatePresence>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10 animate-bounce">
        <div className="w-6 h-10 border-2 border-cyan-400/60 rounded-full flex justify-center backdrop-blur-sm">
          <div className="w-1 h-3 bg-cyan-400 rounded-full mt-2 animate-pulse"></div>
        </div>
      </div>

      {/* Navigation hint */}
      <div className="absolute bottom-4 right-4 z-10 text-cyan-300/60 text-sm backdrop-blur-sm bg-black/30 px-3 py-2 rounded-lg">
        Use mouse to navigate • ESC to close
      </div>

      {/* Accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-white text-black px-4 py-2 rounded z-50"
      >
        Skip to main content
      </a>

      <div id="main-content" className="sr-only">
        <h1>SuiVerse - Interactive Sui Blockchain Learning Platform</h1>
        <p>
          Explore Sui blockchain concepts through immersive 3D ocean visualization. 
          Learn about Move programming language, object models, consensus mechanisms, and more.
        </p>
      </div>
    </main>
  );
}