'use client';

import dynamic from 'next/dynamic';
import { useState, useEffect, memo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import '../styles/ocean-animations.css';

// Dynamic import the OceanBackground component
const OceanBackground = dynamic(() => import('./OceanBackground'), {
  ssr: false,
});

// Modern fallback component with beautiful animations - darker theme
const OceanFallback = memo(() => {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950">
      {/* Modern gradient mesh background - darker */}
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
      
      {/* Animated gradient orbs - darker colors */}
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
      
      {/* Floating light particles - softer glow */}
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
      
      {/* Animated wave overlay - darker tones */}
      <div className="absolute bottom-0 left-0 right-0 h-1/3">
        <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 1200 200">
          <defs>
            <linearGradient id="waveGradientFallback" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(14, 165, 233, 0.15)" />
              <stop offset="100%" stopColor="rgba(2, 132, 199, 0.1)" />
            </linearGradient>
          </defs>
          <path 
            className="animate-wave-flow"
            d="M0,100 C200,50 400,150 600,100 C800,50 1000,150 1200,100 L1200,200 L0,200 Z"
            fill="url(#waveGradientFallback)"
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
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' /%3E%3C/filter%3E%3Crect width='100' height='100' filter='url(%23noiseFilter)' opacity='0.4'/%3E%3C/svg%3E")`,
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
      
      {/* Dark mode overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900/20 via-slate-800/10 to-slate-900/20 opacity-0 dark:opacity-100 pointer-events-none transition-opacity duration-1000" />
    </div>
  );
});
OceanFallback.displayName = 'OceanFallback';

export default function Ocean3DBackground() {
  const [isClient, setIsClient] = useState(false);
  const [hasWebGL, setHasWebGL] = useState(true);
  const [renderError, setRenderError] = useState(false);

  useEffect(() => {
    setIsClient(true);
    
    // Check for WebGL support
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      setHasWebGL(!!gl);
      
      // Additional check for WebGL context limits
      if (gl) {
        const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
        if (debugInfo) {
          const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
          // Check if running in a limited environment (like Chrome headless)
          if (renderer && renderer.includes('SwiftShader')) {
            console.warn('Running in software rendering mode, disabling 3D background');
            setHasWebGL(false);
          }
        }
      }
    } catch (e) {
      console.warn('WebGL not available:', e);
      setHasWebGL(false);
    }
  }, []);

  // Handle Canvas errors
  const handleCreated = () => {
    setRenderError(false);
  };

  const handleError = (error: any) => {
    console.warn('Canvas render error:', error);
    setRenderError(true);
  };

  // If not client-side, no WebGL, or render error, show fallback
  if (!isClient || !hasWebGL || renderError) {
    return <OceanFallback />;
  }

  return (
    <div className="fixed inset-0 -z-10">
      <Canvas
        camera={{ 
          position: [0, 30, 50],
          fov: 60,
          near: 0.1,
          far: 1000
        }}
        dpr={[1, 2]}
        gl={{ 
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
          failIfMajorPerformanceCaveat: false
        }}
        onCreated={handleCreated}
        onError={handleError}
      >
        <OceanBackground />
        <OrbitControls 
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={0.3}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 2.5}
        />
      </Canvas>
      {/* Light theme overlay - subtle enhancement for 3D mode */}
      <div className="absolute inset-0 bg-gradient-to-b from-sky-100/20 via-cyan-50/10 to-blue-100/20 opacity-100 dark:opacity-0 pointer-events-none transition-opacity duration-1000" />
    </div>
  );
}