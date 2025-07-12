"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense, memo, useEffect, useState } from "react";
import OceanScene from "@/components/OceanScene";
import type { TopicNode } from "@/types/graph";
import * as THREE from 'three';
import { OceanPerformanceMonitor } from './ocean/PerformanceMonitor';
import { Html } from '@react-three/drei'

interface Props {
  setActiveId: (id: string | null) => void;
  setActiveNode: (node: TopicNode | null) => void;
  focusPos: [number, number, number] | null;
  setFocusPos: (pos: [number, number, number] | null) => void;
}

// Enhanced Performance Detection
function useAdvancedPerformanceDetection() {
  const [performanceLevel, setPerformanceLevel] = useState<'high' | 'medium' | 'low'>('high');
  
  useEffect(() => {
    const detectPerformance = async () => {
      // GPU Detection
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      
      if (!gl) {
        setPerformanceLevel('low');
        return;
      }
      
      // Check GPU capabilities
      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
      const renderer = debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) : '';
      const vendor = debugInfo ? gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) : '';
      
      // Integrated graphics detection
      if (renderer.toLowerCase().includes('intel') || 
          renderer.toLowerCase().includes('software') ||
          renderer.toLowerCase().includes('swiftshader')) {
        setPerformanceLevel('medium');
      }
      
      // AMD APU detection
      if (renderer.toLowerCase().includes('radeon') && 
          (renderer.toLowerCase().includes('vega') || renderer.toLowerCase().includes('rx'))) {
        setPerformanceLevel('medium');
      }
      
      // Memory detection
      if ((navigator as any).deviceMemory && (navigator as any).deviceMemory < 4) {
        setPerformanceLevel('low');
      }
      
      // CPU cores detection
      if (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4) {
        setPerformanceLevel('medium');
      }
      
      // Mobile device detection
      if (/Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
        setPerformanceLevel('low');
      }
      
      // Network connection quality
      if ('connection' in navigator) {
        const connection = (navigator as any).connection;
        if (connection && (connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g')) {
          setPerformanceLevel('low');
        }
      }
      
      // WebGL performance test
      try {
        const maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);
        const maxRenderbufferSize = gl.getParameter(gl.MAX_RENDERBUFFER_SIZE);
        const maxViewportDims = gl.getParameter(gl.MAX_VIEWPORT_DIMS);
        
        if (maxTextureSize < 4096 || maxRenderbufferSize < 4096) {
          setPerformanceLevel('medium');
        }
      } catch (error) {
        setPerformanceLevel('low');
      }
      
      canvas.remove();
    };
    
    detectPerformance();
  }, []);
  
  return performanceLevel;
}

// Enhanced Loading Component
const OceanLoading = memo(() => (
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

// Error Fallback
const OceanErrorFallback = memo(() => (
  <div className="absolute inset-0 bg-gradient-to-b from-red-900/20 to-blue-900 flex items-center justify-center">
    <div className="text-center space-y-6 p-8 bg-black/70 rounded-2xl border border-red-500/40 backdrop-blur-sm max-w-md mx-4">
      <div className="text-6xl mb-4">🌊</div>
      <h2 className="text-3xl font-bold text-red-300">Ocean Loading Failed</h2>
      <p className="text-red-200 text-lg">
        The epic 3D environment encountered an error. Falling back to basic mode.
      </p>
      <button 
        onClick={() => window.location.reload()} 
        className="px-6 py-3 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg transition-colors"
      >
        Reload Ocean
      </button>
    </div>
  </div>
));

export default function OceanCanvasWrapper({
  setActiveId,
  setActiveNode,
  focusPos,
  setFocusPos,
}: Props) {
  const performanceLevel = useAdvancedPerformanceDetection();
  const [hasError, setHasError] = useState(false);

  // Performance-based settings
  const getCanvasSettings = () => {
    switch (performanceLevel) {
      case 'low':
        return {
          antialias: false,
          powerPreference: 'low-power' as const,
          stencil: false,
          depth: true,
          alpha: false,
          pixelRatio: Math.min(window.devicePixelRatio, 1),
          shadowMapSize: 512,
          toneMappingExposure: 0.8,
        };
      case 'medium':
        return {
          antialias: true,
          powerPreference: 'default' as const,
          stencil: false,
          depth: true,
          alpha: false,
          pixelRatio: Math.min(window.devicePixelRatio, 1.5),
          shadowMapSize: 1024,
          toneMappingExposure: 1.0,
        };
      case 'high':
      default:
        return {
          antialias: true,
          powerPreference: 'high-performance' as const,
          stencil: true,
          depth: true,
          alpha: false,
          pixelRatio: Math.min(window.devicePixelRatio, 2),
          shadowMapSize: 2048,
          toneMappingExposure: 1.2,
        };
    }
  };

  const settings = getCanvasSettings();

  if (hasError) {
    return <OceanErrorFallback />;
  }

  return (
    <Suspense fallback={<OceanLoading />}>
      <div className="absolute inset-0 w-full h-full">
        <Canvas
        camera={{
          position: [0, 20, 40],
          fov: 60,
          near: 0.1,
          far: 1000,
        }}
        gl={{
          antialias: settings.antialias,
          powerPreference: settings.powerPreference,
          stencil: settings.stencil,
          depth: settings.depth,
          alpha: settings.alpha,
          preserveDrawingBuffer: false,
          failIfMajorPerformanceCaveat: false,
        }}
        dpr={settings.pixelRatio}
        shadows={performanceLevel !== 'low'}
        onCreated={({ gl, scene, camera }) => {
          // Enhanced renderer configuration
          gl.shadowMap.enabled = performanceLevel !== 'low';
          gl.shadowMap.type = performanceLevel === 'high' ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
          gl.shadowMap.autoUpdate = true;
          gl.outputEncoding = THREE.sRGBEncoding;
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = settings.toneMappingExposure;
          gl.physicallyCorrectLights = true;
          
          // Performance optimizations
          gl.setPixelRatio(settings.pixelRatio);
          
          // Scene optimizations
          scene.fog = new THREE.Fog(0x001e3c, 30, 200);
          
          // Camera optimizations
          if (camera instanceof THREE.PerspectiveCamera) {
            camera.updateProjectionMatrix();
          }
        }}
        onError={(error) => {
          console.error('Canvas error:', error);
          setHasError(true);
        }}
      >
            <OceanScene
          setActiveId={setActiveId}
          setActiveNode={setActiveNode}
          focusPos={focusPos}
          setFocusPos={setFocusPos}
        />
          <OceanPerformanceMonitor />
        </Canvas>
      </div>
    </Suspense>
  );
}

