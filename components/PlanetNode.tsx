"use client";

import { Html, Billboard } from "@react-three/drei";
import { useState, memo, useMemo } from "react";
import { TextureLoader } from "three";
import { useLoader } from "@react-three/fiber";
import * as THREE from "three";

const NODE_COLORS = [
  "#59eaff", "#4f93fa", "#7ee7c4", "#7ca7ff", "#af7bff",
  "#ffc887", "#89d5fc", "#fff587", "#b5ffec", "#ffb5f4",
];
function colorForTitle(title: string) {
  let hash = 0;
  for (let i = 0; i < title.length; i++) hash = (hash * 31 + title.charCodeAt(i)) % NODE_COLORS.length;
  return NODE_COLORS[Math.abs(hash)];
}

interface Props {
  position: [number, number, number];
  label: string;
  title: string;
  logoUrl?: string;
  isActive?: boolean;
  onClick?: () => void;
}

function PlanetNodeRaw({ position, label, title, logoUrl, isActive, onClick }: Props) {
  const [hovered, setHovered] = useState(false);

  // ⚠️  Load texture only if a logo is provided
  const texture = logoUrl ? useLoader(TextureLoader, logoUrl) : null;

  const mainColor = colorForTitle(title);
  const SPHERE_RADIUS = 1.74;
  const baseScale = 1.3;
  const scale = hovered ? baseScale * 1.14 : baseScale;

  /* Cache hexagonal ring coordinates */
  const hexagonRings = useMemo(() => {
    const rings: Float32Array[] = [];
    const r = 1.96;
    const segments = 6;
    for (let k = 0; k < 3; k++) {
      const ring: number[] = [];
      for (let i = 0; i <= segments; i++) {
        const a = (Math.PI * 2 * i) / segments;
        let x = Math.cos(a) * r;
        let y = Math.sin(a) * r;
        let z = 0;
        if (k === 1) [x, y, z] = [x, 0, y];
        if (k === 2) [x, y, z] = [0, x, y];
        ring.push(x, y, z);
      }
      rings.push(new Float32Array(ring));
    }
    return rings;
  }, []);

  return (
    <group position={position} scale={scale}>
      {/* Translucent colored sphere */}
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
        onClick={(e) => {
          e.stopPropagation();
          onClick?.();
        }}
      >
        <sphereGeometry args={[SPHERE_RADIUS, 42, 42]} />
        <meshPhysicalMaterial
          color={mainColor}
          metalness={0.39}
          roughness={0.19}
          clearcoat={0.16}
          opacity={0.3}
          transparent
          envMapIntensity={0.38}
        />
      </mesh>

      {/* Hexagonal wireframe */}
      {hexagonRings.map((pos, i) => (
        <line key={i}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[pos, 3]} />
          </bufferGeometry>
          <lineBasicMaterial
            color={mainColor}
            opacity={isActive ? 0.44 : hovered ? 0.33 : 0.15}
            transparent
            depthTest={false}
          />
        </line>
      ))}

      {/* Logo */}
      {texture && (
        <Billboard>
          <mesh position={[0, 0, SPHERE_RADIUS + 0.18]}>
            <planeGeometry args={[1.58, 1.58]} />
            <meshStandardMaterial
              map={texture}
              transparent
              opacity={1}
              emissive="#ffffff"
              emissiveIntensity={hovered ? 0.09 : 0.02}
              depthTest={false}
            />
          </mesh>
        </Billboard>
      )}

      {/* Text label */}
      <Billboard position={[0, -2.2, 0]}>
        <Html
          center
          distanceFactor={24}  /* position farther relative to camera */
          zIndexRange={[0, 0]}  /* always rendered behind 3D */
          style={{
            fontSize: 16,
            fontWeight: 800,
            background: "rgba(19,28,49,0.92)",
            color: mainColor,
            padding: "4px 16px",
            borderRadius: 16,
            boxShadow: "0 2px 12px #002b",
            minWidth: 48,
            textAlign: "center",
            textShadow: "0 1px 6px #0038",
            userSelect: "none",
            pointerEvents: "none",
            border: isActive || hovered ? `2px solid ${mainColor}` : "2px solid #183d5888",
          }}
        >
          {label}
        </Html>
      </Billboard>
    </group>
  );
}

export const PlanetNode = memo(PlanetNodeRaw);
export default PlanetNode;