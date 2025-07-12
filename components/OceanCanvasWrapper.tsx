"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense, memo, useEffect, useState } from "react";
import OceanScene from "@/components/OceanScene";
import type { TopicNode } from "@/types/graph";
import * as THREE from 'three';

interface Props {
  setActiveId: (id: string | null) => void;
  setActiveNode: (node: TopicNode | null) => void;
  focusPos: [number, number, number] | null;
  setFocusPos: (pos: [number, number, number] | null) => void;
}

// Performance Detection Hook
function usePerformanceDetection() {
  const [performanceLevel, setPerformanceLevel] = useState<'high' | 'medium' | 'low'>('high');
  
  useEffect(() => {
    const detectPerformance = () => {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      
      if (!gl) {
        setPerformanceLevel('low');
        return;
      }
      
      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
      const renderer = debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) : '';
      
      // Check for integrated graphics
      if (renderer.toLowerCase().includes('intel') || 
          renderer.toLowerCase().includes('software')) {
        setPerformanceLevel('medium');
      }
      
      // Check device memory (if available)
      if ((navigator as any).deviceMemory && (navigator as any).deviceMemory < 4) {
        setPerformanceLevel('low');
      }
      
      // Check for mobile devices
      if (/Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
        setPerformanceLevel('medium');
      }
      
      // Clean up
      canvas.remove();
    };
    
    detectPerformance();
  }, []);
  
  return performanceLevel;
}

// Loading Component
const OceanLoading = memo(() => (
  <div className="absolute inset-0 bg-gradient-to-b from-[#00273a] via-[#001a2e] to-[#000a14] flex items-center justify-center">
    <div className="flex flex-col items-center space-y-6">
      <div className="relative">
        <div className="w-20 h-20 border-4 border-cyan-400/30 rounded-full animate-spin"></div>
        <div className="absolute inset-0 w-20 h-20 border-4 border-transparent border-t-cyan-400 rounded-full animate-spin" 
             style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
        <div className="absolute inset-2 w-16 h-16 border-2 border-cyan-300/50 rounded-full animate-pulse"></div>
      </div>
      <div className="text-center space-y-2">
        <p className="text-2xl text-cyan-200 font-medium animate-pulse">
          Initializing Ocean Universe...
        </p>
        <div className="text-sm text-cyan-300/70">
          Loading advanced 3D environment
        </div>
      </div>
    </div>
  </div>
));

// Error Fallback Component
const OceanError = memo(() => (
  <div className="absolute inset-0 bg-gradient-to-b from-red-900/20 to-blue-900 flex items-center justify-center">
    <div className="text-center space-y-4 p-8 bg-black/60 rounded-xl border border-red-500/30 backdrop-blur-sm">
      <h2 className="text-2xl font-bold text-red-300">Ocean Loading Failed</h2>
      <p className="text-red-200">Unable to initialize 3D environment</p>
      <button 
        onClick={() => window.location.reload()}
        className="px-6 py-3 bg-red-500/80 text-white rounded-lg hover:bg-red-500 transition-colors"
      >
        Reload Ocean
      </button>
    </div>
  </div>
));

const OceanCanvasWrapper = memo(function OceanCanvasWrapper({
  setActiveId,
  setActiveNode,
  focusPos,
  setFocusPos,
}: Props) {
  const [error, setError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const performanceLevel = usePerformanceDetection();
  
  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);
  
  if (error) {
    return <OceanError />;
  }
  
  if (!isLoaded) {
    return <OceanLoading />;
  }
  
  // Performance-based settings
  const canvasConfig = {
    high: {
      dpr: [1, 2],
      antialias: true,
      alpha: false,
      shadows: true,
      shadowMapSize: 2048
    },
    medium: {
      dpr: [1, 1.5],
      antialias: false,
      alpha: false,
      shadows: true,
      shadowMapSize: 1024
    },
    low: {
      dpr: [0.5, 1],
      antialias: false,
      alpha: false,
      shadows: false,
      shadowMapSize: 512
    }
  };
  
  const config = canvasConfig[performanceLevel];
  
  return (
    <div className="fixed inset-0 z-0 w-screen h-screen">
      <Canvas
        shadows={config.shadows}
        camera={{ 
          position: [0, 15, 35], 
          fov: 60,
          near: 0.1,
          far: 1000
        }}
        gl={{
          antialias: config.antialias,
          alpha: config.alpha,
          powerPreference: "high-performance",
          stencil: false,
          depth: true,
          preserveDrawingBuffer: false
        }}
        dpr={config.dpr}
        style={{ 
          width: "100vw", 
          height: "100vh", 
          display: "block",
          background: "#001122"
        }}
        onError={() => setError(true)}
        onCreated={(state) => {
          // Enable shadow maps if supported
          if (config.shadows) {
            state.gl.shadowMap.enabled = true;
            state.gl.shadowMap.type = THREE.PCFSoftShadowMap;
            state.gl.shadowMap.autoUpdate = true;
          }
          
          // Optimize rendering
          state.gl.physicallyCorrectLights = true;
          state.gl.outputEncoding = THREE.sRGBEncoding;
          state.gl.toneMapping = THREE.ACESFilmicToneMapping;
          state.gl.toneMappingExposure = 1.2;
          
          console.log(`Ocean initialized with ${performanceLevel} performance mode`);
        }}
        frameloop="always"
        performance={{ min: 0.8 }}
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
    </div>
  );
});

export default OceanCanvasWrapper;