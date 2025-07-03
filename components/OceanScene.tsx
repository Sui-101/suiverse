import { OrbitControls } from "@react-three/drei";
import { useEffect, useState } from "react";
import OceanBackground from "./OceanBackground";
import OceanGraph3D from "./OceanGraph3D";
import { CameraFocus } from "./CameraFocus"; // added for camera focus
import type { TopicGraph, TopicNode } from "@/types/graph";
import { NebulaLayer } from "@/components/NebulaLayer";
import { BACKEND_BASE_URL } from "@/lib/config";

interface OceanSceneProps {
  setActiveId: (id: string | null) => void;
  setActiveNode: (node: TopicNode | null) => void;
  focusPos: [number, number, number] | null;
  setFocusPos: (pos: [number, number, number] | null) => void;
}

export default function OceanScene({
  setActiveId,
  setActiveNode,
  focusPos,
  setFocusPos,
}: OceanSceneProps) {
  const [graph, setGraph] = useState<TopicGraph | null>(null);

  useEffect(() => {
    let isMounted = true;
    // fetch(`${BACKEND_BASE_URL}/api/topic-graph`)
    fetch(`/api/topic-graph`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch graph");
        return res.json();
      })
      .then((data: TopicGraph) => {
        if (isMounted) setGraph(data);
      })
      .catch(() => {
        if (isMounted) setGraph(null);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <>
    {/* <NebulaLayer url="/assets/nebula1.png" position={[0, 60, -90]} scale={40} opacity={0.27} /> */}
          <NebulaLayer url="/assets/nebula2.webp" position={[-50, -30, -95]} scale={140} opacity={0.19} rotSpeed={1} />
          <NebulaLayer url="/assets/nebula2.webp" position={[-150, -80, 90]} scale={440} opacity={0.2} rotSpeed={1} />
          <NebulaLayer url="/assets/nebula4.png" position={[80, 20, 180]} scale={156} opacity={0.24} rotSpeed={-0.0003} />
          <NebulaLayer url="/assets/nebula4.png" position={[180, 40, -180]} scale={356} opacity={0.24} rotSpeed={-0.0003} />
      <OceanBackground />
      {graph && (
        <OceanGraph3D
          graph={graph}
          focusPos={focusPos}
          setFocusPos={setFocusPos}
          setActiveId={setActiveId}
          setActiveNode={setActiveNode}
        />
      )}
      {/* Camera focus control */}
      <CameraFocus
        target={focusPos}
        distance={18} // desired camera distance
        speed={0.08}  // smooth movement
        randomize={true} // slight angle randomization
      />
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        enableZoom
        enablePan={false}
        minDistance={6}
        maxDistance={90}
        rotateSpeed={0.45}
        zoomSpeed={0.67}
        maxPolarAngle={Math.PI * 0.93}
        minPolarAngle={Math.PI * 0.22}
      />
    </>
  );
}
