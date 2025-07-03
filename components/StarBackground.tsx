"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

interface StarMeta {
  base: THREE.Vector3;
  phase: number;
  speed: number;
  amp: number;
  twinkleSpeed: number;
  twinklePhase: number;
  colorSeed: number;
}

export function StarBackground({ count = 700, radius = 210 }: { count?: number; radius?: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const stars = useMemo<StarMeta[]>(() => {
    const arr: StarMeta[] = [];
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(2 * Math.random() - 1);
      const theta = 2 * Math.PI * Math.random();
      arr.push({
        base: new THREE.Vector3(
          radius * Math.sin(phi) * Math.cos(theta),
          radius * Math.sin(phi) * Math.sin(theta),
          radius * Math.cos(phi)
        ),
        phase: Math.random() * Math.PI * 2,
        speed: 0.27 + Math.random() * 0.38,              
        amp: 4.5 + Math.random() * 8.5,                  
        twinkleSpeed: 1.2 + Math.random() * 2.2,         
        twinklePhase: Math.random() * Math.PI * 2,
        colorSeed: Math.random(),
      });
    }
    return arr;
  }, [count, radius]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    stars.forEach((star, i) => {
2
      const phase = t * star.speed + star.phase;
      const offset = star.amp * Math.sin(phase);
      const pos = star.base.clone().addScaledVector(star.base.clone().normalize(), offset * 0.2);

      dummy.position.copy(pos);
      dummy.rotation.y = phase * 0.25;
      dummy.rotation.x = phase * 0.12;
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);


      const twinkle = 0.5 + 0.7 * Math.sin(t * star.twinkleSpeed + star.twinklePhase);

      const hue = 210 + 60 * Math.sin(t * 0.1 + star.colorSeed * Math.PI * 2);
      const sat = 80 + 20 * star.colorSeed;
      const light = 55 + 40 * twinkle; 
      meshRef.current!.setColorAt?.(
        i,
        new THREE.Color(`hsl(${hue},${sat}%,${light}%)`)
      );
    });
    meshRef.current!.instanceMatrix.needsUpdate = true;
    meshRef.current!.instanceColor && (meshRef.current!.instanceColor.needsUpdate = true);
  });

  const geom = useMemo(() => new THREE.SphereGeometry(0.25, 7, 7), []);
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "white",
        transparent: true,
        opacity: 1,
      }),
    []
  );

  return (
    <instancedMesh ref={meshRef} args={[geom, mat, count]}>
      {/* nothing needed here */}
    </instancedMesh>
  );
}
