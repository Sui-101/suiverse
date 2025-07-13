"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense, memo, useEffect, useState, useCallback, useRef } from "react";
import OceanScene from "@/components/OceanScene";
import type { TopicNode } from "@/types/graph";
import * as THREE from "three";

interface Props {
  setActiveId: (id: string | null) => void;
  setActiveNode: (node: TopicNode | null) => void;
  focusPos: [number, number, number] | null;
  setFocusPos: (pos: [number, number, number] | null) => void;
}

type PerformanceLevel = "high" | "medium" | "low";

// Enhanced performance detection with proper WebGL checking
const usePerformanceDetection = (): PerformanceLevel => {
  const [performanceLevel, setPerformanceLevel] = useState<PerformanceLevel>("high");
  const detectionRef = useRef(false);

  useEffect(() => {
    // Prevent multiple detections
    if (detectionRef.current) return;
    detectionRef.current = true;

    const detectPerformance = () => {
      try {
        // Mobile detection with comprehensive patterns
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Windows Phone/i.test(
          navigator.userAgent
        ) || (navigator.maxTouchPoints && navigator.maxTouchPoints > 2);
        
        if (isMobile) {
          setPerformanceLevel("low");
          return;
        }

        // Device memory check
        const deviceMemory = (navigator as any).deviceMemory;
        if (deviceMemory !== undefined && deviceMemory < 4) {
          setPerformanceLevel("low");
          return;
        }

        // WebGL capability detection
        const canvas = document.createElement("canvas");
        const gl = canvas.getContext("webgl2") || canvas.getContext("webgl") || canvas.getContext("experimental-webgl");

        if (!gl) {
          setPerformanceLevel("low");
          canvas.remove();
          return;
        }

        // Check WebGL version and extensions for WebGL1
        const isWebGL2 = gl instanceof WebGL2RenderingContext;
        if (!isWebGL2 && gl instanceof WebGLRenderingContext) {
          const hasFloatTextures = gl.getExtension("OES_texture_float");
          const hasDerivatives = gl.getExtension("OES_standard_derivatives");
          
          if (!hasFloatTextures || !hasDerivatives) {
            setPerformanceLevel("medium");
            canvas.remove();
            return;
          }
        }

        // GPU renderer detection
        const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
        if (debugInfo) {
          const renderer = (gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || "").toLowerCase();
          const vendor = (gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) || "").toLowerCase();
          
          // GPU classification
          const lowEndGPUs = ["intel", "software", "swiftshader", "llvmpipe", "mesa", "microsoft basic"];
          const mediumEndGPUs = ["amd", "radeon", "geforce gtx", "mali", "adreno"];
          
          if (lowEndGPUs.some(gpu => renderer.includes(gpu) || vendor.includes(gpu))) {
            setPerformanceLevel("medium");
          } else if (!mediumEndGPUs.some(gpu => renderer.includes(gpu) || vendor.includes(gpu))) {
            // Unknown GPU, use medium for safety
            setPerformanceLevel("medium");
          }
        }

        // Cleanup
        canvas.remove();
      } catch (error) {
        console.warn("Performance detection failed, using medium settings:", error);
        setPerformanceLevel("medium");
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

// Error component with retry options
const OceanError = memo(({ onRetry, error }: { onRetry: () => void; error?: Error }) => (
  <div className="absolute inset-0 w-full h-full bg-gradient-to-b from-red-900/20 to-blue-900 flex items-center justify-center p-4">
    <div className="text-center space-y-4 p-6 bg-black/70 rounded-xl border border-red-500/40 backdrop-blur-sm max-w-md">
      <div className="text-4xl">🌊</div>
      <h2 className="text-xl font-bold text-red-300">Ocean Failed to Load</h2>
      <p className="text-red-200 text-sm">
        {error?.message || "An error occurred while loading the 3D environment."}
      </p>
      <div className="flex gap-3 justify-center">
        <button
          onClick={onRetry}
          className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-400"
          aria-label="Retry loading ocean"
        >
          Retry
        </button>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-gray-400"
          aria-label="Refresh page"
        >
          Refresh Page
        </button>
      </div>
    </div>
  </div>
));
OceanError.displayName = "OceanError";

// Performance-based canvas configuration
const getCanvasSettings = (performanceLevel: PerformanceLevel) => {
  const baseSettings = {
    camera: {
      position: [0, 20, 40] as [number, number, number],
      fov: 60,
      near: 0.1,
      far: performanceLevel === "low" ? 500 : 1000,
    },
    gl: {
      antialias: performanceLevel === "high",
      alpha: false,
      powerPreference: performanceLevel === "high" ? "high-performance" : "default",
      stencil: false,
      depth: true,
      preserveDrawingBuffer: false,
      failIfMajorPerformanceCaveat: false,
    } as const,
    // Fix: Explicitly type dpr as tuple [number, number]
    dpr: (performanceLevel === "low" ? [0.5, 1] : performanceLevel === "medium" ? [0.75, 1.5] : [1, 2]) as [number, number],
    shadows: performanceLevel === "high",
    performance: { 
      min: performanceLevel === "low" ? 0.5 : performanceLevel === "medium" ? 0.7 : 0.8,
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
        
        // Shadow configuration based on performance
        if (performanceLevel !== "low") {
          gl.shadowMap.enabled = true;
          gl.shadowMap.type = performanceLevel === "high" 
            ? THREE.PCFSoftShadowMap 
            : THREE.PCFShadowMap;
          gl.shadowMap.autoUpdate = performanceLevel === "high";
        } else {
          gl.shadowMap.enabled = false;
        }

        // Set pixel ratio with device limits
        const pixelRatio = performanceLevel === "low" 
          ? 1 
          : Math.min(window.devicePixelRatio || 1, performanceLevel === "medium" ? 1.5 : 2);
        gl.setPixelRatio(pixelRatio);
        
        // Fog configuration
        const fogNear = performanceLevel === "low" ? 5 : 10;
        const fogFar = performanceLevel === "low" ? 100 : 200;
        scene.fog = new THREE.Fog(0x001e3c, fogNear, fogFar);

        console.info(`Ocean Canvas initialized - Performance: ${performanceLevel}, DPR: ${pixelRatio}`);
      } catch (err) {
        console.error("Canvas setup error:", err);
        if (mountedRef.current) {
          setError(err as Error);
          setHasError(true);
        }
      }
    },
    [performanceLevel]
  );

  const handleError = useCallback((err: any) => {
    console.error("Canvas runtime error:", err);
    if (mountedRef.current) {
      setError(err);
      setHasError(true);
    }
  }, []);

  // Error state
  if (hasError) {
    return <OceanError onRetry={handleRetry} error={error || undefined} />;
  }

  const canvasSettings = getCanvasSettings(performanceLevel);

  return (
    <div className="fixed inset-0 w-full h-full overflow-hidden" role="region" aria-label="3D Ocean Scene">
      <Suspense fallback={<OceanLoading />}>
        <Canvas
          key={`ocean-${retryKey}-${performanceLevel}`}
          style={{
            width: "100%",
            height: "100%",
            display: "block",
            background: "linear-gradient(180deg, #001122 0%, #000614 50%, #000a14 100%)",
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
    </div>
  );
});

OceanCanvasWrapper.displayName = "OceanCanvasWrapper";

export default OceanCanvasWrapper;