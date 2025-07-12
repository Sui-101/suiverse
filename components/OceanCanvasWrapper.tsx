"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense, memo, useEffect, useState, useCallback } from "react";
import OceanScene from "@/components/OceanScene";
import type { TopicNode } from "@/types/graph";
import * as THREE from "three";
import { OceanPerformanceMonitor } from "./ocean/PerformanceMonitor";

interface Props {
  setActiveId: (id: string | null) => void;
  setActiveNode: (node: TopicNode | null) => void;
  focusPos: [number, number, number] | null;
  setFocusPos: (pos: [number, number, number] | null) => void;
}

// Simple and effective performance detection
function useSimplePerformanceDetection() {
  const [performanceLevel, setPerformanceLevel] = useState<"high" | "medium" | "low">("high");

  useEffect(() => {
    const detectPerformance = () => {
      try {
        // Detect mobile devices
        const isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        if (isMobile) {
          setPerformanceLevel("low");
          return;
        }

        // Check available device memory
        if ((navigator as any).deviceMemory && (navigator as any).deviceMemory < 4) {
          setPerformanceLevel("low");
          return;
        }

        // Check WebGL support
        const canvas = document.createElement("canvas");
        const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");

        if (!gl) {
          setPerformanceLevel("low");
          return;
        }

        // GPU renderer detection
        const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
        if (debugInfo) {
          const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || "";
          if (renderer.toLowerCase().includes("intel") || renderer.toLowerCase().includes("software")) {
            setPerformanceLevel("medium");
          }
        }

        canvas.remove();
      } catch (error) {
        console.warn("Performance detection failed:", error);
        setPerformanceLevel("medium");
      }
    };

    detectPerformance();
  }, []);

  return performanceLevel;
}

// Loading UI
const OceanLoading = memo(() => (
  <div className="absolute inset-0 w-full h-full bg-gradient-to-b from-[#001a2e] via-[#00273a] to-[#000a14] flex items-center justify-center">
    <div className="flex flex-col items-center space-y-4">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-cyan-400/30 rounded-full animate-spin"></div>
        <div
          className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-cyan-400 rounded-full animate-spin"
          style={{ animationDirection: "reverse", animationDuration: "1.5s" }}
        ></div>
      </div>
      <p className="text-cyan-200 text-lg font-medium">Loading Ocean...</p>
    </div>
  </div>
));

// Error UI
const OceanError = memo(({ onRetry }: { onRetry: () => void }) => (
  <div className="absolute inset-0 w-full h-full bg-gradient-to-b from-red-900/20 to-blue-900 flex items-center justify-center">
    <div className="text-center space-y-4 p-6 bg-black/70 rounded-xl border border-red-500/40 backdrop-blur-sm">
      <div className="text-4xl">🌊</div>
      <h2 className="text-xl font-bold text-red-300">Failed to Load Ocean</h2>
      <p className="text-red-200 text-sm">An error occurred while loading the 3D environment.</p>
      <button
        onClick={onRetry}
        className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg transition-colors"
      >
        Retry
      </button>
    </div>
  </div>
));

// Main canvas wrapper
export default memo(function OceanCanvasWrapper({
  setActiveId,
  setActiveNode,
  focusPos,
  setFocusPos,
}: Props) {
  const performanceLevel = useSimplePerformanceDetection();
  const [hasError, setHasError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  const handleRetry = useCallback(() => {
    setHasError(false);
    setRetryKey(prev => prev + 1);
  }, []);

  const handleCanvasCreated = useCallback(
    ({ gl, scene }: any) => {
      try {
        // Renderer settings
        gl.outputColorSpace = THREE.SRGBColorSpace;
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.0;
        gl.shadowMap.enabled = performanceLevel !== "low";
        gl.shadowMap.type = performanceLevel === "high" ? THREE.PCFSoftShadowMap : THREE.BasicShadowMap;

        // Pixel ratio
        const pixelRatio = performanceLevel === "low" ? 1 : Math.min(window.devicePixelRatio, 2);
        gl.setPixelRatio(pixelRatio);

        // Fog
        scene.fog = new THREE.Fog(0x001e3c, 10, 200);

        console.log(`Ocean Canvas initialized - Performance level: ${performanceLevel}`);
      } catch (error) {
        console.error("Canvas setup error:", error);
        setHasError(true);
      }
    },
    [performanceLevel]
  );

  const handleError = useCallback((error: any) => {
    console.error("Canvas error:", error);
    setHasError(true);
  }, []);

  if (hasError) {
    return <OceanError onRetry={handleRetry} />;
  }

  return (
    <div className="fixed inset-0 w-full h-full overflow-hidden">
      <Suspense fallback={<OceanLoading />}>
        <Canvas
          key={`ocean-${retryKey}-${performanceLevel}`}
          style={{
            width: "100%",
            height: "100%",
            display: "block",
            background: "linear-gradient(180deg, #001122 0%, #000614 50%, #000a14 100%)",
          }}
          camera={{
            position: [0, 20, 40],
            fov: 60,
            near: 0.1,
            far: 1000,
          }}
          gl={{
            antialias: performanceLevel !== "low",
            alpha: false,
            powerPreference: performanceLevel === "high" ? "high-performance" : "default",
            stencil: false,
            depth: true,
            preserveDrawingBuffer: false,
            failIfMajorPerformanceCaveat: false,
          }}
          dpr={performanceLevel === "low" ? [0.5, 1] : [1, 2]}
          shadows={performanceLevel !== "low"}
          performance={{ min: performanceLevel === "low" ? 0.5 : 0.8 }}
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
          <OceanPerformanceMonitor performanceLevel={performanceLevel} />
        </Canvas>
      </Suspense>
    </div>
  );
});
