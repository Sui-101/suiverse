"use client";

// OceanCanvasWrapper.tsx
// SuiVerse - Underwater Universe (Three.js + React)
// This component must run client-side only (no SSR).

import { Canvas } from "@react-three/fiber";
import { Suspense, memo } from "react";
import OceanScene from "@/components/OceanScene";
import type { TopicNode } from "@/types/graph";

// Forward all props transparently to OceanScene.
interface Props {
  setActiveId: (id: string | null) => void;
  setActiveNode: (node: TopicNode | null) => void;
  focusPos: [number, number, number] | null;
  setFocusPos: (pos: [number, number, number] | null) => void;
}

// Use memo to avoid re-renders when props don't change.
const OceanCanvasWrapper = memo(function OceanCanvasWrapper({
  setActiveId,
  setActiveNode,
  focusPos,
  setFocusPos,
}: Props) {
  return (
    <div className="fixed inset-0 z-0 w-screen h-screen pointer-events-none">
      <Canvas
        shadows
        camera={{ position: [0, 0, 34], fov: 56 }}
        gl={{ antialias: true, alpha: false }}
        dpr={typeof window !== "undefined" ? window.devicePixelRatio : 1.5}
        style={{ width: "100vw", height: "100vh", display: "block" }}
        eventSource={typeof window !== "undefined" ? document.getElementById("__next") || undefined : undefined}
      >
        {/* Background color/fog are defined in OceanScene or OceanBackground */}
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
