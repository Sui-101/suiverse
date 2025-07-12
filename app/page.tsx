"use client";

import { Suspense, useEffect, useCallback, memo, useState, useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ErrorBoundary } from "react-error-boundary";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/stores/app-store";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import type { TopicNode } from "@/types/graph";
import { 
  ChevronDown, 
  Waves, 
  Fish, 
  Star, 
  Award, 
  BookOpen, 
  Users, 
  Zap, 
  Globe,
  ArrowRight,
  Play
} from "lucide-react";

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
          Loading 3D Environment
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
      <p className="text-red-300/80 text-sm">
        This might be due to graphics limitations or browser compatibility issues.
      </p>
      <div className="flex flex-col gap-3">
        <Button 
          onClick={resetErrorBoundary}
          className="bg-red-600 hover:bg-red-700 text-white font-semibold"
        >
          Try Again
        </Button>
        <Button 
          onClick={() => window.location.reload()}
          variant="outline" 
          className="border-red-500 text-red-300 hover:bg-red-600/20"
        >
          Refresh Page
        </Button>
      </div>
    </div>
  </div>
));

// Performance Warning Component
const PerformanceWarning = memo(() => {
  const [showWarning, setShowWarning] = useState(false);
  
  useEffect(() => {
    // Simple performance detection
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    
    if (!gl || 
        (navigator.deviceMemory && navigator.deviceMemory < 4) ||
        /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
      setShowWarning(true);
    }
    
    canvas.remove();
  }, []);

  if (!showWarning) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -50 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 pointer-events-auto"
    >
      <div className="bg-amber-500/90 backdrop-blur-lg text-amber-900 px-6 py-4 rounded-xl shadow-xl border border-amber-400/50 max-w-md text-center">
        <div className="flex items-center gap-3 mb-2">
          <Zap className="w-5 h-5" />
          <span className="font-semibold">Performance Notice</span>
        </div>
        <p className="text-sm">
          For the best 3D experience, we recommend using a modern device with dedicated graphics.
        </p>
        <button
          onClick={() => setShowWarning(false)}
          className="mt-3 bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          Got it
        </button>
      </div>
    </motion.div>
  );
});

// Hero Section Component
const HeroSection = memo(() => {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });

  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const scrollToOcean = () => {
    const oceanSection = document.getElementById('ocean-section');
    if (oceanSection) {
      oceanSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <motion.section 
      ref={containerRef}
      style={{ y, opacity }}
      className="relative min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-950 via-blue-900 to-blue-800 overflow-hidden"
    >

      {/* Hero Content */}
      <div className="relative z-10 text-center max-w-6xl mx-auto px-6">
        {/* Main Title */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2 }}
        >
          <h1 className="text-8xl md:text-9xl lg:text-[12rem] font-bold mb-6 leading-none">
            <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-teal-300 bg-clip-text text-transparent drop-shadow-2xl">
              Sui
            </span>
            <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-300 bg-clip-text text-transparent drop-shadow-2xl">
              Verse
            </span>
          </h1>
        </motion.div>

        {/* Subtitle */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="mb-12"
        >
          <p className="text-3xl md:text-4xl text-cyan-100 mb-6 font-light leading-relaxed">
            Dive into the Future of Blockchain
          </p>
          <p className="text-xl md:text-2xl text-cyan-200/80 leading-relaxed max-w-4xl mx-auto">
            Experience blockchain education through immersive 3D environments.
            <br />
            Where learning meets innovation in the depths of the digital ocean.
          </p>
        </motion.div>

        {/* Feature Cards */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16 max-w-4xl mx-auto"
        >
          {[
            { icon: Waves, title: "Immersive 3D Ocean", desc: "Navigate through stunning underwater environments" },
            { icon: Fish, title: "Interactive Learning", desc: "Engage with marine life that teaches blockchain concepts" },
            { icon: Star, title: "Gamified Experience", desc: "Earn certificates and unlock new depths of knowledge" }
          ].map((feature, index) => (
            <motion.div
              key={index}
              whileHover={{ scale: 1.05, y: -10 }}
              className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-8 text-center hover:bg-white/20 transition-all duration-300"
            >
              <div className="w-16 h-16 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <feature.icon className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
              <p className="text-cyan-200 leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Call to Action */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.4 }}
          className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16"
        >
          <motion.button
            onClick={scrollToOcean}
            whileHover={{ 
              scale: 1.05, 
              boxShadow: "0 20px 40px rgba(0,188,212,0.4)",
              y: -5
            }}
            whileTap={{ scale: 0.95 }}
            className="group bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white px-12 py-6 rounded-2xl font-bold text-xl shadow-2xl transition-all duration-300 flex items-center gap-4"
          >
            <Play className="w-6 h-6 group-hover:scale-110 transition-transform" />
            <span>Dive into the Ocean</span>
            <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
          </motion.button>
          
          <Link href="/articles">
            <motion.button
              whileHover={{ scale: 1.05, y: -5 }}
              whileTap={{ scale: 0.95 }}
              className="group bg-white/10 backdrop-blur-lg border-2 border-cyan-300/30 hover:border-cyan-300/60 text-cyan-100 px-12 py-6 rounded-2xl font-bold text-xl hover:bg-white/20 transition-all duration-300 flex items-center gap-4"
            >
              <BookOpen className="w-6 h-6 group-hover:scale-110 transition-transform" />
              <span>Explore Articles</span>
            </motion.button>
          </Link>
        </motion.div>

        {/* Statistics */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.8 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-3xl mx-auto"
        >
          {[
            { icon: Users, number: "25K+", label: "Learners" },
            { icon: BookOpen, number: "1.2K+", label: "Articles" },
            { icon: Award, number: "150+", label: "Certificates" },
            { icon: Globe, number: "50+", label: "Projects" }
          ].map((stat, index) => (
            <motion.div
              key={index}
              whileHover={{ scale: 1.05 }}
              className="text-center"
            >
              <div className="w-12 h-12 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <div className="text-3xl font-bold text-white mb-1">{stat.number}</div>
              <div className="text-cyan-200">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 2.5 }}
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2 cursor-pointer"
        onClick={scrollToOcean}
      >
        <motion.div
          animate={{ y: [0, 15, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="flex flex-col items-center"
        >
          <div className="w-8 h-12 border-2 border-cyan-300/60 rounded-full flex justify-center backdrop-blur-sm bg-white/10 hover:border-cyan-300 hover:bg-white/20 transition-all duration-300">
            <ChevronDown className="w-4 h-4 text-cyan-300 mt-2" />
          </div>
          <p className="text-cyan-300/60 text-sm mt-3 hover:text-cyan-300 transition-colors">
            Scroll to explore the ocean
          </p>
        </motion.div>
      </motion.div>
    </motion.section>
  );
});

// Ocean Section Component  
const OceanSection = memo(() => {
  const { activeNodeId, setActiveNode } = useAppStore();
  const [activeNode, setActiveNodeState] = useState<TopicNode | null>(null);
  const [focusPos, setFocusPos] = useState<[number, number, number] | null>(null);

  const handleSetActiveId = useCallback((id: string | null) => {
    useAppStore.getState().setActiveNode(id);
  }, []);

  const handleSetActiveNode = useCallback((node: TopicNode | null) => {
    setActiveNodeState(node);
  }, []);

  return (
    <section id="ocean-section" className="relative min-h-screen bg-[#001122]">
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

      {/* Ocean UI Overlays */}
      <div className="absolute top-6 left-6 z-20 text-cyan-300/80 text-sm backdrop-blur-sm bg-black/30 px-4 py-2 rounded-xl border border-white/10">
        <div className="flex items-center gap-2 mb-2">
          <Waves className="w-4 h-4" />
          <span className="font-semibold">Ocean Navigation</span>
        </div>
        <div className="space-y-1 text-xs">
          <div>Mouse: Look around</div>
          <div>Scroll: Zoom in/out</div>
          <div>Click: Interact with objects</div>
        </div>
      </div>

      {/* Back to Top Button */}
      <motion.button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className="fixed bottom-6 right-6 z-20 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white p-4 rounded-full shadow-2xl transition-all duration-300"
      >
        <ChevronDown className="w-6 h-6 rotate-180" />
      </motion.button>

      {/* Ocean Stats */}
      <div className="absolute bottom-6 left-6 z-20 text-cyan-300/60 text-xs backdrop-blur-sm bg-black/20 px-3 py-2 rounded-lg border border-white/10">
        <div className="flex items-center gap-2">
          <Fish className="w-3 h-3" />
          <span>Interactive ocean environment</span>
        </div>
      </div>
    </section>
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
      className="fixed right-0 top-0 h-full w-96 bg-white/95 backdrop-blur-sm shadow-2xl z-50 overflow-y-auto"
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

  // Handle body scroll when modal is open
  useEffect(() => {
    if (activeNodeId) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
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
      }
      if (e.key === ' ') {
        e.preventDefault();
        // Handle spacebar for interactions
      }
    };

    document.addEventListener('keydown', handleGlobalKeyDown);
    return () => document.removeEventListener('keydown', handleGlobalKeyDown);
  }, [activeNodeId, setActiveNode]);

  return (
    <main className="relative">
      {/* Hero Section */}
      <HeroSection />
      
      {/* Ocean Section */}
      <OceanSection />

      {/* Docs Overlay */}
      <AnimatePresence mode="wait">
        <DocsOverlay />
      </AnimatePresence>

      {/* Accessibility */}
      <div className="sr-only">
        <h1>SuiVerse - Interactive Sui Blockchain Learning Platform</h1>
        <p>
          Dive into the future of blockchain education through immersive 3D ocean environments. 
          Learn Sui blockchain concepts, Move programming language, consensus mechanisms, and more 
          through interactive underwater experiences.
        </p>
      </div>
    </main>
  );
}