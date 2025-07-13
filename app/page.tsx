"use client";

import { Suspense, useCallback, memo, useState, useRef, useEffect } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ErrorBoundary } from "react-error-boundary";
import { Button } from "@/components/ui/button";
import { AnimatePresence, motion, useScroll, useTransform, useMotionValue, useSpring } from "framer-motion";
import type { TopicNode } from "@/types/graph";
import { 
  ChevronDown, 
  Waves, 
  Fish, 
  Star, 
  Award, 
  BookOpen, 
  Users, 
  Globe,
  ArrowRight,
  AlertTriangle,
  RefreshCw,
  Sparkles,
  Anchor,
  Shell,
  Compass,
  MousePointer,
  Zap,
  Shield,
  Coins
} from "lucide-react";

// Constants
const PARTICLE_COUNT = 30;
const BUBBLE_COUNT = 15;

// Lazy load heavy component
const OceanCanvasWrapper = dynamic(
  () => import("@/components/OceanCanvasWrapper"),
  {
    ssr: false,
    loading: () => <OceanLoadingSkeleton />,
  }
);

// Enhanced Loading Component with Ocean Theme
const OceanLoadingSkeleton = memo(() => (
  <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-blue-950 to-black flex items-center justify-center overflow-hidden">
    <div className="absolute inset-0 opacity-30">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900 via-transparent to-transparent animate-pulse" />
    </div>
    
    <div className="relative flex flex-col items-center space-y-8 z-10">
      <div className="relative">
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 animate-pulse" />
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 animate-ping" />
      </div>
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold text-white/90 animate-pulse">
          Preparing Ocean Environment
        </h2>
        <p className="text-lg text-blue-200/60">
          Loading immersive experience...
        </p>
      </div>
    </div>
  </div>
));
OceanLoadingSkeleton.displayName = "OceanLoadingSkeleton";

// Error Fallback Component
const OceanErrorFallback = memo(({ error, resetErrorBoundary }: { error: Error; resetErrorBoundary: () => void }) => (
  <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="text-center space-y-6 p-10 bg-slate-800/90 backdrop-blur-xl rounded-3xl border border-red-500/30 shadow-2xl max-w-lg mx-4"
    >
      <AlertTriangle className="w-20 h-20 text-red-400 mx-auto animate-pulse" />
      <h2 className="text-3xl font-bold text-red-300">Ocean Rendering Error</h2>
      <p className="text-red-200/80 text-lg">
        The 3D ocean environment encountered an issue. 
      </p>
      <div className="flex gap-4 justify-center">
        <Button
          onClick={resetErrorBoundary}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl flex items-center gap-2 transition-all duration-300 hover:scale-105"
        >
          <RefreshCw className="w-5 h-5" />
          Try Again
        </Button>
        <Link href="/articles">
          <Button className="bg-slate-700 hover:bg-slate-600 text-white px-6 py-3 rounded-xl transition-all duration-300 hover:scale-105">
            Browse Articles
          </Button>
        </Link>
      </div>
    </motion.div>
  </div>
));
OceanErrorFallback.displayName = "OceanErrorFallback";

// Ocean Background Component
const OceanBackground = memo(() => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-blue-950 to-black" />
    );
  }

  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Base gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-blue-950 to-black" />
      
      {/* Animated water effect */}
      <div className="absolute inset-0">
        <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
          <defs>
            <linearGradient id="oceanGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0f172a" stopOpacity="0.8" />
              <stop offset="50%" stopColor="#1e3a8a" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.9" />
            </linearGradient>
            <filter id="turbulence">
              <feTurbulence type="turbulence" baseFrequency="0.02" numOctaves="3" result="turbulence" />
              <feDisplacementMap in2="turbulence" in="SourceGraphic" scale="20" xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>
          <rect width="100%" height="100%" fill="url(#oceanGradient)" filter="url(#turbulence)" opacity="0.5" />
        </svg>
      </div>

      {/* Light rays */}
      <div className="absolute inset-0">
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute top-0 w-1 h-full bg-gradient-to-b from-cyan-400/20 via-blue-400/10 to-transparent"
            style={{
              left: `${20 + i * 15}%`,
              transformOrigin: 'top',
            }}
            animate={{
              opacity: [0.3, 0.6, 0.3],
              scaleY: [1, 1.2, 1],
              rotate: [i * 2 - 5, i * 2 + 5, i * 2 - 5],
            }}
            transition={{
              duration: 10 + i * 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      {/* Floating particles */}
      <FloatingParticles />
      
      {/* Bubbles */}
      <BubbleEffect />
    </div>
  );
});
OceanBackground.displayName = "OceanBackground";

// Generate stable pseudo-random values based on index
const generateStableRandom = (seed: number, multiplier: number = 1) => {
  const x = Math.sin(seed) * 10000;
  return (x - Math.floor(x)) * multiplier;
};

// Floating Particles Component
const FloatingParticles = memo(() => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
    id: i,
    x: generateStableRandom(i * 1.1, 100),
    y: generateStableRandom(i * 1.2, 100),
    size: generateStableRandom(i * 1.3, 3) + 1,
    duration: generateStableRandom(i * 1.4, 20) + 20,
    delay: generateStableRandom(i * 1.5, 10),
  }));

  return (
    <>
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute rounded-full bg-gradient-to-br from-cyan-300 to-blue-400"
          style={{
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            left: `${particle.x}%`,
            filter: 'blur(0.5px)',
          }}
          initial={{ top: '110%' }}
          animate={{
            top: '-10%',
            x: [0, 30, -20, 0],
          }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            delay: particle.delay,
            ease: "linear",
          }}
        />
      ))}
    </>
  );
});
FloatingParticles.displayName = "FloatingParticles";

// Bubble Effect Component
const BubbleEffect = memo(() => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const bubbles = Array.from({ length: BUBBLE_COUNT }, (_, i) => ({
    id: i,
    x: generateStableRandom(i * 2.1, 100),
    size: generateStableRandom(i * 2.2, 20) + 10,
    duration: generateStableRandom(i * 2.3, 15) + 15,
    delay: generateStableRandom(i * 2.4, 10),
  }));

  return (
    <>
      {bubbles.map((bubble) => (
        <motion.div
          key={bubble.id}
          className="absolute rounded-full border border-white/10 bg-white/5"
          style={{
            width: `${bubble.size}px`,
            height: `${bubble.size}px`,
            left: `${bubble.x}%`,
          }}
          initial={{ bottom: '-5%' }}
          animate={{
            bottom: '105%',
            x: [0, 10, -10, 0],
            scale: [1, 1.1, 0.9, 1],
          }}
          transition={{
            duration: bubble.duration,
            repeat: Infinity,
            delay: bubble.delay,
            ease: "easeOut",
          }}
        />
      ))}
    </>
  );
});
BubbleEffect.displayName = "BubbleEffect";

// Hero Section Component
const HeroSection = memo(() => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });

  const opacity = useTransform(scrollYProgress, [0, 0.8, 1], [1, 0.3, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1, 1.1, 1.2]);
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"]);

  const handleScrollToOcean = useCallback(() => {
    document.getElementById('ocean-section')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <motion.div 
      ref={containerRef}
      id="hero-section"
      style={{ opacity }}
      className="relative w-full h-screen flex items-center justify-center"
    >
      {/* Ocean Background */}
      <motion.div 
        style={{ scale }}
        className="absolute inset-0 w-full h-full"
      >
        <OceanBackground />
      </motion.div>

      {/* Dark overlay that increases with scroll */}
      <motion.div 
        className="absolute inset-0 bg-black pointer-events-none"
        style={{
          opacity: useTransform(scrollYProgress, [0, 0.5, 1], [0, 0.3, 0.8])
        }}
      />

      {/* Content */}
      <motion.div 
        style={{ y }}
        className="relative z-10 text-center max-w-5xl mx-auto px-6"
      >
        {/* Logo/Brand */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="mb-8"
        >
          <div className="inline-flex items-center gap-3 px-6 py-3 bg-white/10 backdrop-blur-md rounded-full border border-white/20">
            <Waves className="w-5 h-5 text-cyan-400" />
            <span className="text-lg font-medium text-white">SuiVerse</span>
          </div>
        </motion.div>

        {/* Main Title */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="text-5xl md:text-7xl lg:text-8xl font-bold mb-6"
        >
          <span className="block text-white/90 leading-tight">
            Dive Deep Into
          </span>
          <span className="block bg-gradient-to-r from-cyan-300 via-blue-400 to-indigo-500 bg-clip-text text-transparent leading-tight">
            Blockchain Ocean
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.4 }}
          className="text-xl md:text-2xl text-white/70 mb-12 max-w-2xl mx-auto"
        >
          Experience blockchain education through an immersive 3D underwater journey
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.6 }}
          className="flex flex-col sm:flex-row gap-4 justify-center items-center"
        >
          <Button
            onClick={handleScrollToOcean}
            className="group relative px-8 py-4 bg-white/20 backdrop-blur-md text-white rounded-full border border-white/30 overflow-hidden transition-all duration-300 hover:bg-white/30 hover:scale-105"
          >
            <span className="relative z-10 flex items-center gap-2 text-lg font-medium">
              Start Exploring
              <motion.div
                animate={{ x: [0, 5, 0] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
              >
                <ArrowRight className="w-5 h-5" />
              </motion.div>
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </Button>

          <Link href="/articles">
            <Button className="px-8 py-4 bg-transparent text-white rounded-full border border-white/20 hover:bg-white/10 transition-all duration-300 hover:scale-105">
              <span className="flex items-center gap-2 text-lg">
                <BookOpen className="w-5 h-5" />
                Read Articles
              </span>
            </Button>
          </Link>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="flex flex-col items-center gap-2 text-white/60"
          >
            <MousePointer className="w-5 h-5" />
            <span className="text-sm">Scroll to dive</span>
            <ChevronDown className="w-6 h-6" />
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
});
HeroSection.displayName = "HeroSection";

// Ocean Section Component - ENHANCED VERSION
const OceanSection = memo(() => {
  const [focusPos, setFocusPos] = useState<[number, number, number] | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeNode, setActiveNode] = useState<TopicNode | null>(null);
  const [isCanvasInteracting, setIsCanvasInteracting] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  // Fade in effect when section comes into view
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "start start"]
  });

  const sectionOpacity = useTransform(scrollYProgress, [0, 0.5, 1], [0, 0.5, 1]);

  // Track if ocean section is in view
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.5 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      if (sectionRef.current) {
        observer.unobserve(sectionRef.current);
      }
    };
  }, []);

  // Prevent scroll issues when interacting with canvas
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (isCanvasInteracting && isInView) {
        e.preventDefault();
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleWheel);
  }, [isCanvasInteracting, isInView]);

  // Navigate back to top
  const handleBackToTop = useCallback(() => {
    // Disable canvas interaction
    setIsCanvasInteracting(false);
    // Smooth scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <motion.section 
      ref={sectionRef}
      id="ocean-section" 
      style={{ opacity: sectionOpacity }}
      className="relative w-full min-h-screen bg-gradient-to-b from-black via-blue-950/50 to-black overflow-hidden"
    >
      {/* Back to Top Button */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ 
          opacity: isInView ? 1 : 0, 
          scale: isInView ? 1 : 0.8,
          pointerEvents: isInView ? 'auto' : 'none'
        }}
        transition={{ duration: 0.3 }}
        className="fixed top-6 left-6 z-40"
      >
        <Button
          onClick={handleBackToTop}
          className="group relative px-6 py-3 bg-black/60 backdrop-blur-xl text-white rounded-full border border-cyan-500/30 overflow-hidden transition-all duration-300 hover:bg-black/80 hover:scale-105 hover:border-cyan-400/50"
        >
          <span className="relative z-10 flex items-center gap-2 font-medium">
            <motion.div
              animate={{ x: [-2, 0, -2] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            >
              <ChevronDown className="w-5 h-5 rotate-180" />
            </motion.div>
            Back to Surface
          </span>
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-600/20 to-blue-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </Button>
      </motion.div>

      {/* Enhanced Ocean Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="absolute top-0 left-0 right-0 z-30 p-6"
      >
        <div className="max-w-7xl mx-auto">
          <div className="bg-black/40 backdrop-blur-xl rounded-2xl p-6 border border-cyan-500/20">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center">
                    <Anchor className="w-6 h-6 text-white" />
                  </div>
                  Ocean Explorer
                </h2>
                <p className="text-blue-200/80 text-sm">Navigate the depths of blockchain knowledge</p>
              </div>
              <div className="hidden md:flex items-center gap-6">
                <div className="text-right">
                  <p className="text-cyan-300 text-sm font-medium">Controls</p>
                  <p className="text-blue-200/60 text-xs">Mouse: Navigate • Scroll: Zoom • Click: Explore</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
      
      {/* 3D Ocean Canvas Container with Enhanced Styling */}
      <div 
        className="relative w-full h-screen"
        onMouseEnter={() => isInView && setIsCanvasInteracting(true)}
        onMouseLeave={() => setIsCanvasInteracting(false)}
      >
        {/* Decorative corner elements */}
        <div className="absolute top-0 left-0 w-32 h-32 bg-gradient-to-br from-cyan-500/20 to-transparent rounded-br-full" />
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-blue-500/20 to-transparent rounded-bl-full" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-indigo-500/20 to-transparent rounded-tr-full" />
        <div className="absolute bottom-0 right-0 w-32 h-32 bg-gradient-to-tl from-purple-500/20 to-transparent rounded-tl-full" />

        {/* 3D Ocean Canvas */}
        <ErrorBoundary
          fallback={<OceanErrorFallback error={new Error("Failed to load 3D ocean")} resetErrorBoundary={() => window.location.reload()} />}
          onError={(error) => console.error('Ocean error:', error)}
        >
          <Suspense fallback={<OceanLoadingSkeleton />}>
            <div className="absolute inset-0 z-10" style={{ pointerEvents: isInView ? 'auto' : 'none' }}>
              <OceanCanvasWrapper
                setActiveId={setActiveId}
                setActiveNode={setActiveNode}
                focusPos={focusPos}
                setFocusPos={setFocusPos}
                disabled={!isInView}
              />
            </div>
          </Suspense>
        </ErrorBoundary>

        {/* Depth indicator */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="absolute left-6 top-1/2 -translate-y-1/2 z-20"
        >
          <div className="bg-black/40 backdrop-blur-xl rounded-full p-4 border border-cyan-500/20">
            <div className="flex flex-col items-center gap-4">
              <span className="text-cyan-300/60 text-xs font-medium">DEPTH</span>
              <div className="w-1 h-40 bg-gradient-to-b from-cyan-400 via-blue-500 to-indigo-600 rounded-full" />
              <span className="text-blue-200/60 text-xs">∞</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Enhanced Ocean Info Footer */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.5 }}
        className="absolute bottom-0 left-0 right-0 z-30 p-6"
      >
        <div className="max-w-7xl mx-auto">
          <div className="bg-black/40 backdrop-blur-xl rounded-2xl p-6 border border-cyan-500/20">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <motion.div 
                whileHover={{ scale: 1.05 }}
                className="flex items-center gap-3 p-4 bg-gradient-to-r from-cyan-500/10 to-transparent rounded-xl"
              >
                <div className="w-10 h-10 rounded-full bg-cyan-500/20 flex items-center justify-center">
                  <Fish className="w-5 h-5 text-cyan-300" />
                </div>
                <div>
                  <p className="text-cyan-300 font-bold text-lg">80+</p>
                  <p className="text-cyan-300/60 text-sm">Interactive Nodes</p>
                </div>
              </motion.div>

              <motion.div 
                whileHover={{ scale: 1.05 }}
                className="flex items-center gap-3 p-4 bg-gradient-to-r from-blue-500/10 to-transparent rounded-xl"
              >
                <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                  <Compass className="w-5 h-5 text-blue-300" />
                </div>
                <div>
                  <p className="text-blue-300 font-bold text-lg">3D</p>
                  <p className="text-blue-300/60 text-sm">Navigation</p>
                </div>
              </motion.div>

              <motion.div 
                whileHover={{ scale: 1.05 }}
                className="flex items-center gap-3 p-4 bg-gradient-to-r from-indigo-500/10 to-transparent rounded-xl"
              >
                <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center">
                  <Zap className="w-5 h-5 text-indigo-300" />
                </div>
                <div>
                  <p className="text-indigo-300 font-bold text-lg">Real-time</p>
                  <p className="text-indigo-300/60 text-sm">Rendering</p>
                </div>
              </motion.div>

              <motion.div 
                whileHover={{ scale: 1.05 }}
                className="flex items-center gap-3 p-4 bg-gradient-to-r from-purple-500/10 to-transparent rounded-xl"
              >
                <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                  <Star className="w-5 h-5 text-purple-300" />
                </div>
                <div>
                  <p className="text-purple-300 font-bold text-lg">Immersive</p>
                  <p className="text-purple-300/60 text-sm">Experience</p>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Active Node Info Panel */}
      <AnimatePresence>
        {activeNode && (
          <motion.div
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            className="absolute right-6 top-1/2 -translate-y-1/2 z-20 max-w-sm"
          >
            <div className="bg-black/60 backdrop-blur-xl rounded-2xl p-6 border border-cyan-500/30">
              <h3 className="text-2xl font-bold text-white mb-3">{activeNode.label}</h3>
              <p className="text-blue-200/80 mb-4">{activeNode.description || "Explore this concept in the ocean depths"}</p>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span className="text-cyan-300 text-sm">Click to learn more</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
});
OceanSection.displayName = "OceanSection";

// Main Page Component
export default function Page() {
  // Fix for scroll issues - ensure proper scroll restoration
  useEffect(() => {
    // Restore scroll behavior on mount
    document.documentElement.style.scrollBehavior = 'smooth';
    document.body.style.overflow = 'visible';
    
    return () => {
      // Clean up on unmount
      document.documentElement.style.scrollBehavior = '';
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <main className="relative w-full overflow-x-hidden">
      <style jsx global>{`
        /* Hide the video background for this page */
        video {
          display: none !important;
        }
        
        /* Override the main padding from ClientLayout */
        main.flex {
          padding: 0 !important;
        }
        
        /* Ensure sections take proper viewport */
        #hero-section {
          width: 100%;
          height: 100vh;
        }
        
        #ocean-section {
          width: 100%;
          min-height: 100vh;
        }
        
        /* Prevent horizontal scroll */
        html, body {
          overflow-x: hidden;
        }
        
        /* Ensure Three.js canvas doesn't block scroll */
        canvas {
          pointer-events: auto !important;
        }
      `}</style>
      
      <HeroSection />
      <OceanSection />
      
      {/* SEO & Accessibility */}
      <div className="sr-only">
        <h1>SuiVerse - Interactive Ocean of Blockchain Knowledge</h1>
        <p>
          Dive into the depths of blockchain education through our immersive 3D ocean environment. 
          Navigate through interactive nodes representing different blockchain concepts, from basic fundamentals 
          to advanced Sui blockchain features. Use your mouse to explore, scroll to zoom, and click on glowing 
          nodes to unlock detailed information about each topic.
        </p>
      </div>
    </main>
  );
}