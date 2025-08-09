import { useRef } from "react";
import { Html, Float } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import Image from "next/image";
import type { TopicNode } from "@/types/graph";

interface Props {
  node: TopicNode;
  position: [number, number, number];
  isFocused: boolean;
  setActiveId: (id: string | null) => void;
  setActiveNode: (node: TopicNode | null) => void;
  setFocusPos: (pos: [number, number, number]) => void;
  onClick?: () => void;
}

export default function OceanNode3D({
  node,
  position,
  isFocused,
  setActiveId,
  setActiveNode,
  setFocusPos,
  onClick,
}: Props) {
  const meshRef = useRef<THREE.Mesh>(null!);
  
  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.scale.lerp(
        new THREE.Vector3(isFocused ? 1.38 : 1, isFocused ? 1.38 : 1, isFocused ? 1.38 : 1),
        0.16
      );
      meshRef.current.material.emissiveIntensity = isFocused ? 1.15 : 0.42;
    }
  });

  // Ensure position is valid
  if (!position || position.length !== 3) {
    console.warn(`Invalid position for node ${node.id}:`, position);
    return null;
  }

  return (
    <Float speed={1.1} rotationIntensity={0.18} floatIntensity={0.35}>
      <mesh
        ref={meshRef}
        position={position}
        castShadow
        onClick={(e) => {
          e.stopPropagation();
          e.nativeEvent.stopImmediatePropagation(); 
          setActiveId(node.id);
          setActiveNode(node);
          setFocusPos(position);
          if (onClick) onClick();
        }}
                
      >
        <sphereGeometry args={[1.06, 44, 44]} />
        <meshPhysicalMaterial
          color={isFocused ? "#7fe9fd" : "#13bddc"}
          roughness={0.12}
          metalness={0.09}
          transmission={0.91}
          clearcoat={0.82}
          clearcoatRoughness={0.13}
          thickness={0.39}
          ior={1.36}
          emissive={isFocused ? "#37e6ff" : "#0f3e63"}
          emissiveIntensity={isFocused ? 1.15 : 0.42}
          opacity={isFocused ? 0.95 : 0.89}
          transparent
        />
        {/* Node logo */}
        {node.logoUrl && (
          <Html distanceFactor={1.5} position={[0, 0, 1.2]} style={{ pointerEvents: "none" }}>
            <Image
              src={node.logoUrl}
              alt={node.label}
              width={44}
              height={44}
              style={{ borderRadius: "100%", boxShadow: "0 0 8px #42e0ff90" }}
            />
          </Html>
        )}
        {/* Label */}
        <Html
          distanceFactor={11}
          position={[0, 1.35, 0]}
          style={{
            color: "#e6fbff",
            fontWeight: "bold",
            fontSize: 18,
            textShadow: "0 2px 10px #00374d, 0 0px 3px #6df",
            pointerEvents: "none",
            userSelect: "none",
            textAlign: "center",
            width: "max-content",
          }}
          center
        >
          {node.label}
        </Html>
      </mesh>
    </Float>
  );
}
