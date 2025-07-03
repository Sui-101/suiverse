"use client";

import * as THREE from "three";
import { useRef } from "react";
import { useForceGraph3d } from "@/hooks/useForceGraph3d";
import { StarBackground } from "@/components/StarBackground";
import { PlanetNode } from "@/components/PlanetNode";
import { CameraFocus } from "@/components/CameraFocus";
import { AnimatedEdge } from "@/components/AnimatedEdge";
import { NebulaLayer } from "@/components/NebulaLayer";
import type { TopicGraph, TopicNode } from "@/types/graph";

export interface TopicGraph3DProps {
  graph: TopicGraph;
  focusPos: [number, number, number] | null;
  setFocusPos: (v: [number, number, number] | null) => void;
  activeId: string | null;
  setActiveId: (id: string | null) => void;
  setActiveNode: (node: TopicNode | null) => void;
}

/**
 * 3D Topic Graph Visualization.
 * Nodes can be focused in the center; UI overlays are placed at the top to avoid overlap.
 */
export default function TopicGraph3D({
  graph,
  focusPos,
  setFocusPos,
  activeId,
  setActiveId,
  setActiveNode,
}: TopicGraph3DProps) {
  // Use d3-force-3d to simulate layout
  const { nodes, links } = useForceGraph3d(graph);
  const dummyRef = useRef<THREE.Object3D>(null);

  return (
    <>
      {/* Nebula and stars background */}
      <NebulaLayer url="/assets/nebula1.png" position={[0, 60, -90]} scale={40} opacity={0.27} />
      <NebulaLayer url="/assets/nebula2.webp" position={[-50, -30, -95]} scale={140} opacity={0.19} rotSpeed={0.001} />
      <NebulaLayer url="/assets/nebula4.png" position={[80, 20, 180]} scale={156} opacity={0.24} rotSpeed={-0.0003} />
      <StarBackground count={5} radius={90} />

      {/* Lights */}
      <ambientLight intensity={1.23} />
      <directionalLight position={[22, 24, 18]} intensity={2.1} castShadow />

      {/* Camera focus logic (smooth transitions to focused nodes) */}
      <CameraFocus target={focusPos} onArrived={() => setFocusPos(null)} />

      {/* Render graph edges */}
      {links.map((l, i) => {
        const start = new THREE.Vector3(l.source.x, l.source.y, l.source.z);
        const end = new THREE.Vector3(l.target.x, l.target.y, l.target.z);
        const mid = start.clone().lerp(end, 0.5);
        const direction = end.clone().sub(start).normalize();
        const base = 2.1;

        const isRelated = !!activeId && (l.source.id === activeId || l.target.id === activeId);
        const color = isRelated ? "#fffed3" : "#76eefe";
        const opacity = isRelated ? 0.32 : 0.1;

        return (
          <group key={i} ref={dummyRef}>
            {Array.from({ length: 15 }).map((_, j) => {
              const mag = 0.11 * (j - 2);
              const angle = ((j - 2) * Math.PI) / 5 + i * 0.7;
              const offset = new THREE.Vector3(
                Math.cos(angle) * mag,
                Math.sin(angle) * mag * 0.25,
                Math.sin(angle * 1.04) * mag * 0.4
              );
              const control = mid
                .clone()
                .add(
                  new THREE.Vector3(
                    -direction.z * base * 0.78,
                    direction.y * 0.17,
                    direction.x * base * 0.62
                  )
                )
                .add(offset);

              const path = new THREE.CatmullRomCurve3([start, control, end]);
              return (
                <mesh key={j}>
                  <tubeGeometry args={[path, 36, 0.018, 8, false]} />
                  <meshStandardMaterial
                    color={color}
                    opacity={opacity}
                    transparent
                    metalness={0.47}
                    roughness={0.17}
                  />
                </mesh>
              );
            })}
            <AnimatedEdge
              start={start}
              end={end}
              isActive={isRelated}
              curve={new THREE.CatmullRomCurve3([start, mid, end])}
            />
          </group>
        );
      })}

      {/* Render graph nodes (planets) */}
      {nodes.map((n) => (
        <PlanetNode
          key={n.id}
          position={[n.x, n.y, n.z]}
          label={n.label}
          logoUrl={n.logoUrl}
          title={n.title}
          isActive={activeId === n.id}
          onClick={() => {
            setActiveId(n.id);
            setActiveNode(n);
            setFocusPos([n.x, n.y, n.z]);
          }}
        />
      ))}
    </>
  );
}
