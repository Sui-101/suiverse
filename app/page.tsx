"use client";

import { Suspense, useCallback, memo, useState, useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ErrorBoundary } from "react-error-boundary";
import { Button } from "@/components/ui/button";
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
  Globe,
  ArrowRight,
  AlertTriangle,
  RefreshCw,
  Sparkles,
  Anchor,
  Shell,
  Compass
} from "lucide-react";

// Constants
const PARTICLE_COUNT = 20;
const STATS_DATA = [
  { icon: Users, number: "50K+", label: "Deep Divers", color: "text-cyan-400" },
  { icon: BookOpen, number: "2.5K+", label: "Ocean Guides", color: "text-blue-400" },
  { icon: Award, number: "500+", label: "Treasures", color: "text-indigo-400" },
  { icon: Globe, number: "100+", label: "Reef Projects", color: "text-purple-400" }
];

const FEATURES_DATA = [
  { 
    icon: Anchor, 
    title: "Deep Learning", 
    desc: "Explore blockchain fundamentals in ocean depths", 
    color: "from-cyan-500 to-blue-600" 
  },
  { 
    icon: Compass, 
    title: "Navigate Knowledge", 
    desc: "Interactive 3D environment guides your journey", 
    color: "from-blue-500 to-indigo-600" 
  },
  { 
    icon: Shell, 
    title: "Collect Treasures", 
    desc: "Earn certificates and unlock achievements", 
    color: "from-indigo-500 to-purple-600" 
  }
];

// Lazy load heavy component
const OceanCanvasWrapper = dynamic(
  () => import("@/components/OceanCanvasWrapper"),
  {
    ssr: false,
    loading: () => <OceanLoadingSkeleton />,
  }
);

// Optimized Loading Component
const OceanLoadingSkeleton = memo(() => (
  <div className="absolute inset-0 bg-gradient-to-b from-cyan-950 via-blue-900 to-indigo-950 flex items-center justify-center overflow-hidden">
    {/* Wave SVG Background */}
    <div className="absolute inset-0">
      <div className="absolute bottom-0 left-0 right-0 h-96 bg-gradient-to-t from-blue-800/50 to-transparent animate-pulse" />
      <WaveSVG className="animate-wave" fill="#1e40af" opacity={0.3} />
      <WaveSVG className="animate-wave-delayed" fill="#2563eb" opacity={0.5} />
    </div>
    
    <div className="relative flex flex-col items-center space-y-8 z-10">
      <BubbleLoader />
      <LoadingText />
    </div>
  </div>
));
OceanLoadingSkeleton.displayName = "OceanLoadingSkeleton";

// Wave SVG Component
const WaveSVG = memo(({ className, fill, opacity }: { className: string; fill: string; opacity: number }) => (
  <svg 
    className={`absolute bottom-0 w-full h-48 ${className}`} 
    viewBox="0 0 1440 320" 
    preserveAspectRatio="none"
  >
    <path 
      fill={fill} 
      fillOpacity={opacity} 
      d="M0,96L48,112C96,128,192,160,288,160C384,160,480,128,576,122.7C672,117,768,139,864,154.7C960,171,1056,181,1152,165.3C1248,149,1344,107,1392,85.3L1440,64L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
    />
  </svg>
));
WaveSVG.displayName = "WaveSVG";

// Bubble Loader Component
const BubbleLoader = memo(() => (
  <div className="relative w-32 h-32">
    {[0, 2, 4].map((inset) => (
      <div 
        key={inset}
        className={`absolute inset-${inset} border-4 border-cyan-400/30 rounded-full animate-ping`}
        style={{ animationDelay: `${inset * 100}ms` }}
      />
    ))}
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="w-16 h-16 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-full animate-pulse shadow-lg shadow-blue-500/50" />
    </div>
  </div>
));
BubbleLoader.displayName = "BubbleLoader";

// Loading Text Component
const LoadingText = memo(() => (
  <div className="text-center space-y-4">
    <h2 className="text-4xl font-bold bg-gradient-to-r from-cyan-300 via-blue-400 to-indigo-500 bg-clip-text text-transparent animate-pulse">
      Diving into SuiVerse
    </h2>
    <p className="text-xl text-blue-200/80 animate-fade-in">
      Preparing your underwater journey...
    </p>
    <div className="flex items-center justify-center space-x-2 text-cyan-300/60">
      <Fish className="w-5 h-5 animate-swim" />
      <span className="text-sm">Loading oceanic wonders</span>
      <Fish className="w-5 h-5 animate-swim-reverse" />
    </div>
  </div>
));
LoadingText.displayName = "LoadingText";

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

// Animated Particles Component
const AnimatedParticles = memo(() => {
  const particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    opacity: Math.random() * 0.5 + 0.5,
    duration: Math.random() * 20 + 10,
    delay: Math.random() * 5
  }));

  return (
    <div className="absolute inset-0 overflow-hidden">
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute w-1 h-1 bg-cyan-400 rounded-full"
          initial={{ 
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            opacity: particle.opacity
          }}
          animate={{ 
            top: [null, "-10%"],
            opacity: [null, 0]
          }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            ease: "linear",
            delay: particle.delay
          }}
        />
      ))}
    </div>
  );
});
AnimatedParticles.displayName = "AnimatedParticles";

// Hero Section Component
const HeroSection = memo(() => {
  const containerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });

  const y = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 1.1]);

  const handleScrollToOcean = useCallback(() => {
    document.getElementById('ocean-section')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <motion.section 
      ref={containerRef}
      style={{ opacity }}
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Background */}
      <motion.div 
        style={{ y, scale }}
        className="absolute inset-0 bg-gradient-to-b from-cyan-950 via-blue-900 to-indigo-950"
      >
        <AnimatedParticles />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
      </motion.div>

      {/* Content */}
      <div className="relative z-10 text-center max-w-6xl mx-auto px-6">
        <HeroBadge />
        <HeroTitle />
        <HeroSubtitle />
        <HeroCTA onScrollToOcean={handleScrollToOcean} />
        <HeroFeatures />
        <HeroStats />
        <ScrollIndicator />
      </div>
    </motion.section>
  );
});
HeroSection.displayName = "HeroSection";

// Hero Sub-components
const HeroBadge = memo(() => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.8 }}
    className="inline-flex items-center gap-2 px-4 py-2 mb-8 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 backdrop-blur-sm rounded-full border border-cyan-400/30"
  >
    <Sparkles className="w-4 h-4 text-cyan-400" />
    <span className="text-sm font-medium text-cyan-300">Experience the Future of Blockchain Learning</span>
  </motion.div>
));
HeroBadge.displayName = "HeroBadge";

const HeroTitle = memo(() => (
  <motion.h1
    initial={{ opacity: 0, y: 30 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 1, delay: 0.2 }}
    className="text-6xl md:text-8xl font-black mb-6 leading-tight"
  >
    <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-indigo-500 bg-clip-text text-transparent">
      Dive Into
    </span>
    <br />
    <span className="bg-gradient-to-r from-blue-400 via-indigo-500 to-purple-600 bg-clip-text text-transparent">
      SuiVerse Ocean
    </span>
  </motion.h1>
));
HeroTitle.displayName = "HeroTitle";

const HeroSubtitle = memo(() => (
  <motion.p
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 1, delay: 0.4 }}
    className="text-xl md:text-2xl text-blue-200/90 mb-12 max-w-3xl mx-auto leading-relaxed"
  >
    Explore blockchain technology through an immersive 3D underwater experience. 
    Navigate the depths of knowledge in the most beautiful way possible.
  </motion.p>
));
HeroSubtitle.displayName = "HeroSubtitle";

const HeroCTA = memo(({ onScrollToOcean }: { onScrollToOcean: () => void }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 1, delay: 0.6 }}
    className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16"
  >
    <Button
      onClick={onScrollToOcean}
      className="group bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white px-8 py-6 rounded-2xl text-lg font-semibold shadow-xl hover:shadow-2xl hover:shadow-blue-500/25 transition-all duration-300 hover:scale-105"
    >
      <span className="flex items-center gap-3">
        Start Diving
        <motion.div
          animate={{ x: [0, 5, 0] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
        >
          <ArrowRight className="w-5 h-5" />
        </motion.div>
      </span>
    </Button>
    
    <Link href="/articles">
      <Button className="group bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white px-8 py-6 rounded-2xl text-lg font-semibold border border-white/20 hover:border-white/30 shadow-xl transition-all duration-300 hover:scale-105">
        <span className="flex items-center gap-3">
          <BookOpen className="w-5 h-5" />
          Read Articles
        </span>
      </Button>
    </Link>
  </motion.div>
));
HeroCTA.displayName = "HeroCTA";

const HeroFeatures = memo(() => (
  <motion.div
    initial={{ opacity: 0, y: 40 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 1, delay: 0.8 }}
    className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16"
  >
    {FEATURES_DATA.map((feature, i) => (
      <FeatureCard key={i} {...feature} />
    ))}
  </motion.div>
));
HeroFeatures.displayName = "HeroFeatures";

const FeatureCard = memo(({ icon: Icon, title, desc, color }: typeof FEATURES_DATA[0]) => (
  <motion.div
    whileHover={{ y: -5, scale: 1.02 }}
    className="group relative p-6 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 hover:border-white/20 transition-all duration-300"
  >
    <div className={`w-12 h-12 mb-4 rounded-xl bg-gradient-to-r ${color} p-2.5 group-hover:scale-110 transition-transform duration-300`}>
      <Icon className="w-full h-full text-white" />
    </div>
    <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
    <p className="text-blue-200/70">{desc}</p>
    <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-cyan-500/0 via-blue-500/0 to-indigo-500/0 group-hover:from-cyan-500/10 group-hover:via-blue-500/10 group-hover:to-indigo-500/10 transition-all duration-500" />
  </motion.div>
));
FeatureCard.displayName = "FeatureCard";

const HeroStats = memo(() => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ duration: 1, delay: 1 }}
    className="grid grid-cols-2 md:grid-cols-4 gap-6"
  >
    {STATS_DATA.map((stat, i) => (
      <StatCard key={i} {...stat} />
    ))}
  </motion.div>
));
HeroStats.displayName = "HeroStats";

const StatCard = memo(({ icon: Icon, number, label, color }: typeof STATS_DATA[0]) => (
  <motion.div
    whileHover={{ scale: 1.05 }}
    className="relative group"
  >
    <div className="p-4 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 group-hover:border-white/20 transition-all duration-300">
      <Icon className={`w-6 h-6 ${color} mb-2 mx-auto`} />
      <div className={`text-2xl font-bold ${color}`}>{number}</div>
      <div className="text-sm text-blue-200/60">{label}</div>
    </div>
  </motion.div>
));
StatCard.displayName = "StatCard";

const ScrollIndicator = memo(() => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1, y: [0, 10, 0] }}
    transition={{ duration: 2, repeat: Infinity, delay: 1.5 }}
    className="absolute bottom-8 left-1/2 -translate-x-1/2"
  >
    <ChevronDown className="w-8 h-8 text-cyan-400/60" />
  </motion.div>
));
ScrollIndicator.displayName = "ScrollIndicator";

// Ocean Section Component
const OceanSection = memo(() => {
  const [focusPos, setFocusPos] = useState<[number, number, number] | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeNode, setActiveNode] = useState<TopicNode | null>(null);

  return (
    <section 
      id="ocean-section" 
      className="relative h-screen overflow-hidden bg-gradient-to-b from-indigo-950 to-black"
    >
      <OceanHeader />
      
      <ErrorBoundary
        fallback={<OceanErrorFallback error={new Error()} resetErrorBoundary={() => window.location.reload()} />}
        onError={(error) => console.error('Ocean error:', error)}
      >
        <Suspense fallback={<OceanLoadingSkeleton />}>
          <OceanCanvasWrapper
            setActiveId={setActiveId}
            setActiveNode={setActiveNode}
            focusPos={focusPos}
            setFocusPos={setFocusPos}
          />
        </Suspense>
      </ErrorBoundary>

      <OceanFooter />
    </section>
  );
});
OceanSection.displayName = "OceanSection";

const OceanHeader = memo(() => (
  <motion.div 
    initial={{ opacity: 0, y: -20 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.8 }}
    className="absolute top-0 left-0 right-0 z-20 p-6 bg-gradient-to-b from-black/50 to-transparent"
  >
    <div className="max-w-7xl mx-auto flex items-center justify-between">
      <div>
        <h2 className="text-3xl font-bold text-white mb-2">Explore the Ocean</h2>
        <p className="text-blue-200/70">Click on glowing nodes to discover blockchain concepts</p>
      </div>
      <div className="flex items-center gap-4">
        <div className="px-4 py-2 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20">
          <span className="text-sm text-blue-200">Use mouse to navigate • Scroll to zoom</span>
        </div>
      </div>
    </div>
  </motion.div>
));
OceanHeader.displayName = "OceanHeader";

const OceanFooter = memo(() => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.8, delay: 0.5 }}
    className="absolute bottom-0 left-0 right-0 z-20 p-6 bg-gradient-to-t from-black/50 to-transparent"
  >
    <div className="max-w-7xl mx-auto flex items-center justify-center gap-8">
      <InfoBadge icon={Fish} text="80+ Interactive Nodes" color="text-cyan-300/60" />
      <InfoBadge icon={Waves} text="Immersive 3D Experience" color="text-blue-300/60" />
      <InfoBadge icon={Star} text="Real-time Rendering" color="text-indigo-300/60" />
    </div>
  </motion.div>
));
OceanFooter.displayName = "OceanFooter";

const InfoBadge = memo(({ icon: Icon, text, color }: { icon: any; text: string; color: string }) => (
  <div className={`flex items-center gap-2 ${color}`}>
    <Icon className="w-5 h-5" />
    <span className="text-sm">{text}</span>
  </div>
));
InfoBadge.displayName = "InfoBadge";

// Global Styles Component
const GlobalStyles = () => (
  <style jsx global>{`
    @keyframes wave {
      0% { transform: translateX(0) translateZ(0) scaleY(1); }
      50% { transform: translateX(-25%) translateZ(0) scaleY(0.8); }
      100% { transform: translateX(-50%) translateZ(0) scaleY(1); }
    }
    @keyframes wave-delayed {
      0% { transform: translateX(0) translateZ(0) scaleY(1); }
      50% { transform: translateX(-25%) translateZ(0) scaleY(1.1); }
      100% { transform: translateX(-50%) translateZ(0) scaleY(1); }
    }
    @keyframes swim {
      0%, 100% { transform: translateX(-5px); }
      50% { transform: translateX(5px); }
    }
    @keyframes swim-reverse {
      0%, 100% { transform: translateX(5px); }
      50% { transform: translateX(-5px); }
    }
    @keyframes fade-in {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    .animate-wave {
      animation: wave 20s cubic-bezier(0.36, 0.45, 0.63, 0.53) infinite;
    }
    .animate-wave-delayed {
      animation: wave-delayed 20s cubic-bezier(0.36, 0.45, 0.63, 0.53) infinite;
      animation-delay: -5s;
    }
    .animate-swim {
      animation: swim 3s ease-in-out infinite;
    }
    .animate-swim-reverse {
      animation: swim-reverse 3s ease-in-out infinite;
    }
    .animate-fade-in {
      animation: fade-in 1s ease-out;
    }
  `}</style>
);

// Main Page Component
export default function Page() {
  return (
    <main className="relative bg-gradient-to-b from-slate-950 to-slate-900">
      <GlobalStyles />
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