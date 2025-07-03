
"use client";

import { useLoader } from "@react-three/fiber";
import { TextureLoader, AdditiveBlending, DoubleSide } from "three";
import { useMemo } from "react";

interface Props {
  url: string;
  position: [number, number, number];
  scale?: number;
  opacity?: number;
  rotSpeed?: number;
}

export function NebulaLayer({
  url,
  position,
  scale = 100,
  opacity = 0.2,
  rotSpeed = 0,
}: Props) {

  const texture = useLoader(TextureLoader, url, (loader) => {
    loader.crossOrigin = "";
  });

  const mat = useMemo(() => {
    texture.wrapS = texture.wrapT = 1000;

    return {
      map: texture,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: AdditiveBlending,
      side: DoubleSide,
    };
  }, [texture, opacity]);

  return (
    <mesh position={position} scale={scale} rotation-z={rotSpeed ? Math.PI : 0}>
      <planeGeometry args={[1, 1]} />
      {/* @ts-ignore */}
      <meshBasicMaterial {...mat} />
    </mesh>
  );
}
