'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import { ChevronDown, Waves, Sparkles, Compass } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState, useRef } from 'react';
import dynamic from 'next/dynamic';
import { HeroLogo } from '@/components/ui/LogoVariants';

// Dynamic import for OceanCanvasWrapper
const OceanCanvasWrapper = dynamic(() => import('@/components/OceanCanvasWrapper'), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 bg-gradient-to-b from-[#001122] via-[#000614] to-[#000a14]" />
  ),
});

export default function HeroSection() {
  const [mounted, setMounted] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeNode, setActiveNode] = useState<any>(null);
  const [focusPos, setFocusPos] = useState<[number, number, number] | null>(null);
  const [isOceanActive, setIsOceanActive] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const heroContentRef = useRef<HTMLDivElement>(null);
  
  const { scrollY } = useScroll();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });
  
  // Parallax effects for hero content only
  const heroOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0, 0.5], [0, -100]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;
      
      // Activate ocean controls when user scrolls to the bottom
      if (scrollPosition + windowHeight >= documentHeight - 100) {
        setIsOceanActive(true);
      } else {
        setIsOceanActive(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <section ref={containerRef} className="relative min-h-screen bg-gradient-to-b from-[#001122] via-[#000614] to-[#000a14]">
      {/* Fixed Ocean Background Container - Full Width */}
      <div className="fixed top-0 left-0 right-0 bottom-0 w-screen h-screen bg-gradient-to-b from-[#001122] via-[#000614] to-[#000a14]">
        {mounted && (
          <div className={`absolute inset-0 w-full h-full transition-all duration-700 ${
            isOceanActive ? 'opacity-100' : 'opacity-80'
          }`}>
            <OceanCanvasWrapper
              setActiveId={setActiveId}
              setActiveNode={setActiveNode}
              focusPos={focusPos}
              setFocusPos={setFocusPos}
            />
          </div>
        )}
        
        {/* Gradient Overlays - 밝게 조정 */}
        <div className={`absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-700 ${
          isOceanActive ? 'opacity-0' : 'opacity-100'
        }`}>
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/20 to-transparent" />
        </div>
      </div>
      
      {/* Hero Content - moves with scroll */}
      <motion.div 
        ref={heroContentRef}
        style={{ opacity: heroOpacity, y: heroY }}
        className="relative z-10 min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 sm:px-6 lg:px-8"
      >
        <div className="text-center max-w-6xl mx-auto">
          {/* Animated badges */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-wrap gap-3 justify-center mb-8"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/10 backdrop-blur-md border border-blue-500/20 rounded-full">
              <Waves className="w-4 h-4 text-blue-400" />
              <span className="text-sm text-blue-300 font-medium">Deep Ocean of Knowledge</span>
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500/10 backdrop-blur-md border border-purple-500/20 rounded-full">
              <Compass className="w-4 h-4 text-purple-400" />
              <span className="text-sm text-purple-300 font-medium">Navigate the Sui Ecosystem</span>
            </div>
          </motion.div>

          {/* Logo with Main title */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.05 }}
            className="mb-8"
          >
            <HeroLogo />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-6xl md:text-8xl lg:text-9xl font-bold text-white mb-6 relative"
          >
            <span className="block relative">
              <span className="relative z-10">Dive Deep Into</span>
            </span>
            <span className="block mt-2 text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-500 animate-gradient-x relative">
              Sui Ecosystem
            </span>
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl md:text-2xl lg:text-3xl text-gray-300 mb-12 max-w-4xl mx-auto leading-relaxed"
          >
            Discover, learn, and contribute to the most innovative blockchain ecosystem.
            <span className="block mt-2 text-lg md:text-xl text-gray-400">
              Access curated resources, earn certifications, and explore groundbreaking projects.
            </span>
          </motion.p>
          
          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link
              href="/articles"
              className="group relative px-8 py-4 overflow-hidden rounded-full font-semibold text-lg transition-all duration-300 transform hover:scale-105"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-blue-600 to-cyan-600 transition-transform duration-300 group-hover:scale-110" />
              <span className="absolute inset-0 bg-gradient-to-r from-blue-600 to-cyan-600 opacity-0 blur-xl transition-opacity duration-300 group-hover:opacity-70" />
              <span className="relative z-10 text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                Explore Articles
              </span>
            </Link>
            
            <Link
              href="/certificates"
              className="group relative px-8 py-4 overflow-hidden rounded-full font-semibold text-lg border-2 border-purple-500/50 transition-all duration-300 transform hover:scale-105"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-purple-600/20 to-blue-600/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <span className="relative z-10 text-purple-300 group-hover:text-white flex items-center gap-2 transition-colors">
                <Compass className="w-5 h-5" />
                Get Certified
              </span>
            </Link>
          </motion.div>
          
          {/* Scroll indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1 }}
            className="absolute bottom-10 left-1/2 transform -translate-x-1/2"
          >
            <motion.div
              animate={{ 
                y: [0, 10, 0],
              }}
              transition={{ 
                duration: 2, 
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="flex flex-col items-center gap-2"
            >
              <span className="text-sm text-gray-400">Scroll to explore</span>
              <ChevronDown className="w-6 h-6 text-cyan-400" />
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}