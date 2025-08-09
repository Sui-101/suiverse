"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense, memo, useEffect, useState, useCallback, useRef } from "react";
import OceanScene from "@/components/OceanScene";
import type { TopicNode } from "@/types/graph";
import * as THREE from "three";
import WebGLErrorHandler from "@/components/WebGLErrorHandler";
import "../styles/ocean-animations.css";

interface Props {
  setActiveId: (id: string | null) => void;
  setActiveNode: (node: TopicNode | null) => void;
  focusPos: [number, number, number] | null;
  setFocusPos: (pos: [number, number, number] | null) => void;
}

type PerformanceLevel = "high" | "medium" | "low";

// Simplified performance detection - Always use 3D mode
const usePerformanceDetection = (): PerformanceLevel => {
  const [performanceLevel, setPerformanceLevel] = useState<PerformanceLevel>("high");

  useEffect(() => {
    // Simple performance detection based on device capabilities
    const detectPerformance = () => {
      try {
        // Mobile detection for performance optimization only
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Windows Phone/i.test(
          navigator.userAgent
        ) || (navigator.maxTouchPoints && navigator.maxTouchPoints > 2);
        
        if (isMobile) {
          setPerformanceLevel("medium");
          return;
        }

        // Device memory check for performance optimization
        const deviceMemory = (navigator as any).deviceMemory;
        if (deviceMemory !== undefined && deviceMemory < 4) {
          setPerformanceLevel("medium");
          return;
        }

        // Default to high performance - always use 3D
        setPerformanceLevel("high");
        console.info("3D Ocean mode enabled");
      } catch (error) {
        console.warn("Performance detection failed, using high settings:", error);
        setPerformanceLevel("high");
      }
    };

    detectPerformance();
  }, []);

  return performanceLevel;
};

// Loading component with smooth animations
const OceanLoading = memo(() => (
  <div className="absolute inset-0 w-full h-full bg-gradient-to-b from-[#001a2e] via-[#00273a] to-[#000a14] flex items-center justify-center">
    <div className="flex flex-col items-center space-y-4">
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 border-4 border-cyan-400/30 rounded-full animate-spin" />
        <div 
          className="absolute inset-0 border-4 border-transparent border-t-cyan-400 rounded-full animate-spin"
          style={{ animationDirection: "reverse", animationDuration: "1.5s" }}
        />
      </div>
      <p className="text-cyan-200 text-lg font-medium animate-pulse">Loading Ocean...</p>
    </div>
  </div>
));
OceanLoading.displayName = "OceanLoading";

// Beautiful CSS ocean fallback - Modern and darker theme
const OceanFallback = memo(() => (
  <div className="absolute inset-0 w-full h-full overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950">
    {/* Modern gradient mesh background */}
    <div 
      className="absolute inset-0"
      style={{
        background: `
          radial-gradient(ellipse at 10% 20%, rgba(14, 165, 233, 0.3) 0%, transparent 45%),
          radial-gradient(ellipse at 70% 10%, rgba(59, 130, 246, 0.25) 0%, transparent 50%),
          radial-gradient(ellipse at 90% 50%, rgba(6, 182, 212, 0.2) 0%, transparent 45%),
          radial-gradient(ellipse at 30% 70%, rgba(8, 145, 178, 0.25) 0%, transparent 55%),
          radial-gradient(ellipse at 60% 90%, rgba(2, 132, 199, 0.2) 0%, transparent 50%),
          linear-gradient(135deg, 
            rgba(15, 23, 42, 0.95) 0%,
            rgba(30, 41, 59, 0.9) 20%,
            rgba(30, 58, 138, 0.85) 40%,
            rgba(29, 78, 216, 0.8) 60%,
            rgba(37, 99, 235, 0.75) 80%,
            rgba(14, 165, 233, 0.7) 100%
          )
        `
      }}
    />
    
    {/* Animated gradient orbs */}
    <div className="absolute inset-0">
      <div 
        className="absolute w-96 h-96 -top-48 -left-48 rounded-full blur-3xl animate-float-slow"
        style={{
          background: 'radial-gradient(circle, rgba(14, 165, 233, 0.3) 0%, transparent 70%)'
        }}
      />
      <div 
        className="absolute w-80 h-80 -bottom-40 -right-40 rounded-full blur-3xl animate-float-medium"
        style={{
          background: 'radial-gradient(circle, rgba(59, 130, 246, 0.25) 0%, transparent 70%)',
          animationDelay: '2s'
        }}
      />
      <div 
        className="absolute w-64 h-64 top-1/3 left-1/2 -translate-x-1/2 rounded-full blur-2xl animate-float-fast"
        style={{
          background: 'radial-gradient(circle, rgba(6, 182, 212, 0.2) 0%, transparent 70%)',
          animationDelay: '4s'
        }}
      />
    </div>
    
    {/* Floating light particles */}
    <div className="absolute inset-0">
      {Array.from({ length: 30 }).map((_, i) => (
        <div
          key={i}
          className="absolute rounded-full animate-bubble-rise"
          style={{
            width: `${Math.random() * 4 + 2}px`,
            height: `${Math.random() * 4 + 2}px`,
            left: `${Math.random() * 100}%`,
            bottom: `-${Math.random() * 20}%`,
            animationDelay: `${Math.random() * 10}s`,
            animationDuration: `${Math.random() * 10 + 15}s`,
            background: [
              'rgba(147, 197, 253, 0.6)',
              'rgba(96, 165, 250, 0.5)',
              'rgba(34, 211, 238, 0.4)',
              'rgba(14, 165, 233, 0.5)'
            ][Math.floor(Math.random() * 4)],
            boxShadow: `0 0 ${Math.random() * 8 + 4}px rgba(147, 197, 253, 0.3)`
          }}
        />
      ))}
    </div>
    
    {/* Animated wave overlay */}
    <div className="absolute bottom-0 left-0 right-0 h-1/3">
      <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 1200 200">
        <defs>
          <linearGradient id="waveGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(14, 165, 233, 0.15)" />
            <stop offset="100%" stopColor="rgba(2, 132, 199, 0.1)" />
          </linearGradient>
        </defs>
        <path 
          className="animate-wave-flow"
          d="M0,100 C200,50 400,150 600,100 C800,50 1000,150 1200,100 L1200,200 L0,200 Z"
          fill="url(#waveGradient)"
        />
        <path 
          className="animate-wave-flow-reverse"
          d="M0,120 C200,70 400,170 600,120 C800,70 1000,170 1200,120 L1200,200 L0,200 Z"
          fill="rgba(59, 130, 246, 0.1)"
          style={{ animationDelay: '2s' }}
        />
      </svg>
    </div>
    
    {/* Subtle noise texture overlay */}
    <div 
      className="absolute inset-0 pointer-events-none opacity-30 mix-blend-soft-light"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' /%3E%3C/filter%3E%3Crect width='100' height='100' filter='url(%23noise)' opacity='0.4'/%3E%3C/svg%3E")`,
      }}
    />
    
    {/* Shimmer effect */}
    <div 
      className="absolute inset-0 pointer-events-none"
      style={{
        background: 'linear-gradient(105deg, transparent 40%, rgba(255, 255, 255, 0.3) 50%, transparent 60%)',
        animation: 'shimmer 8s ease-in-out infinite'
      }}
    />
  </div>
));
OceanFallback.displayName = "OceanFallback";

// Error component with retry options - modern design
const OceanError = memo(({ onRetry }: { onRetry: () => void; error?: Error }) => (
  <div className="relative w-full h-full">
    <OceanFallback />
    <div className="absolute inset-0 flex items-center justify-center p-4">
      <div className="text-center space-y-4 p-8 bg-slate-900/90 rounded-2xl border border-blue-800 backdrop-blur-md shadow-2xl max-w-md">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-full shadow-lg">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-gray-100">3D Mode Unavailable</h2>
        <p className="text-gray-300 text-sm leading-relaxed">
          WebGL is not supported in your current browser or mode. We're displaying a beautiful CSS alternative instead.
        </p>
        <div className="flex gap-3 justify-center pt-2">
          <button
            onClick={onRetry}
            className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white font-medium rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-slate-900"
            aria-label="Retry loading 3D ocean"
          >
            Try 3D Mode
          </button>
        </div>
      </div>
    </div>
  </div>
));
OceanError.displayName = "OceanError";

// Performance-based canvas configuration - Always enable 3D features
const getCanvasSettings = (performanceLevel: PerformanceLevel) => {
  const baseSettings = {
    camera: {
      position: [0, 20, 40] as [number, number, number],
      fov: 60,
      near: 0.1,
      far: 1000,
    },
    gl: {
      antialias: performanceLevel === "high",
      alpha: true,
      powerPreference: performanceLevel === "high" ? "high-performance" : "default",
      stencil: false,
      depth: true,
      preserveDrawingBuffer: false,
      failIfMajorPerformanceCaveat: false, // Never fail - always try 3D
      premultipliedAlpha: false,
    } as const,
    dpr: performanceLevel === "medium" ? [0.75, 1.5] as [number, number] : [1, 2] as [number, number],
    shadows: performanceLevel === "high",
    performance: { 
      min: performanceLevel === "medium" ? 0.7 : 0.8,
      debounce: 200,
    },
  };

  return baseSettings;
};

// Main component
const OceanCanvasWrapper = memo(function OceanCanvasWrapper({
  setActiveId,
  setActiveNode,
  focusPos,
  setFocusPos,
}: Props) {
  const performanceLevel = usePerformanceDetection();
  const [hasError, setHasError] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const handleRetry = useCallback(() => {
    setHasError(false);
    setError(null);
    setRetryKey(prev => prev + 1);
  }, []);

  const handleCanvasCreated = useCallback(
    ({ gl, scene }: any) => {
      if (!mountedRef.current) return;

      try {
        // Renderer configuration
        gl.outputColorSpace = THREE.SRGBColorSpace;
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.0;
        
        // Always enable shadows for better visual quality
        gl.shadowMap.enabled = true;
        gl.shadowMap.type = performanceLevel === "high" 
          ? THREE.PCFSoftShadowMap 
          : THREE.PCFShadowMap;
        gl.shadowMap.autoUpdate = performanceLevel === "high";

        // Set pixel ratio with device limits
        const pixelRatio = Math.min(window.devicePixelRatio || 1, performanceLevel === "medium" ? 1.5 : 2);
        gl.setPixelRatio(pixelRatio);
        
        // Fog configuration
        const fogNear = 10;
        const fogFar = 200;
        scene.fog = new THREE.Fog(0x001e3c, fogNear, fogFar);

        console.info(`3D Ocean Canvas initialized - Performance: ${performanceLevel}, DPR: ${pixelRatio}`);
      } catch (err) {
        console.warn("Canvas setup warning:", err);
        // Don't fail on setup errors - continue with 3D mode
      }
    },
    [performanceLevel]
  );

  const handleError = useCallback((err: any) => {
    console.warn("Canvas runtime warning - continuing with 3D mode:", err);
    // Don't set error state - keep trying with 3D mode
  }, []);

  const canvasSettings = getCanvasSettings(performanceLevel);

  return (
    <div className="fixed inset-0 w-full h-full overflow-hidden" role="region" aria-label="3D Ocean Scene">
      <WebGLErrorHandler fallback={<OceanFallback />}>
        <Suspense fallback={<OceanLoading />}>
          <Canvas
            key={`ocean-${retryKey}-${performanceLevel}-${Date.now()}`}
            style={{
              width: "100%",
              height: "100%",
              display: "block",
              background: "transparent",
              position: "absolute",
              top: 0,
              left: 0,
              zIndex: -1,
            }}
            {...canvasSettings}
            onCreated={handleCanvasCreated}
            onError={handleError}
          >
            <Suspense fallback={null}>
              <OceanScene
                setActiveId={setActiveId}
                setActiveNode={setActiveNode}
                focusPos={focusPos}
                setFocusPos={setFocusPos}
              />
            </Suspense>
          </Canvas>
        </Suspense>
      </WebGLErrorHandler>
    </div>
  );
});

OceanCanvasWrapper.displayName = "OceanCanvasWrapper";

export default OceanCanvasWrapper;