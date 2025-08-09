import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface Bubble {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  size: number;
  life: number;
  maxLife: number;
  phase: number;
  opacity: number;
  rotationSpeed: THREE.Vector3;
  type: number; // Different bubble types
}

// Enhanced Bubbles component - maintains exact same interface as original
export default function Bubbles({ count = 250 }: { count?: number }) {
  const bubblesRef = useRef<THREE.InstancedMesh>(null!);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  const bubbles = useMemo(() => {
    const bubbleArray: Bubble[] = [];
    
    for (let i = 0; i < count; i++) {
      bubbleArray.push({
        position: new THREE.Vector3(
          (Math.random() - 0.5) * 180,
          -45 + Math.random() * 15,
          (Math.random() - 0.5) * 180
        ),
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 0.015,
          0.015 + Math.random() * 0.035,
          (Math.random() - 0.5) * 0.015
        ),
        size: 0.08 + Math.random() * 0.35,
        life: 0,
        maxLife: 6 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.25 + Math.random() * 0.35,
        rotationSpeed: new THREE.Vector3(
          (Math.random() - 0.5) * 0.02,
          (Math.random() - 0.5) * 0.02,
          (Math.random() - 0.5) * 0.02
        ),
        type: Math.floor(Math.random() * 3) // 3 different bubble types
      });
    }
    
    return bubbleArray;
  }, [count]);
  
  useFrame((state) => {
    if (!bubblesRef.current) return;
    
    const time = state.clock.elapsedTime;
    
    bubbles.forEach((bubble, i) => {
      // Update bubble life
      bubble.life += 0.016;
      
      // Enhanced physics simulation
      
      // Buoyancy force (stronger for larger bubbles)
      const buoyancyForce = 0.0008 + (bubble.size * 0.002);
      bubble.velocity.y += buoyancyForce;
      
      // Water resistance (proportional to size and speed)
      const resistance = 0.002 + (bubble.size * 0.001);
      bubble.velocity.multiplyScalar(1 - resistance);
      
      // Turbulent motion based on position and time
      const turbulence = new THREE.Vector3(
        Math.sin(time * 1.8 + bubble.phase + bubble.position.x * 0.1) * 0.0008,
        Math.cos(time * 1.2 + bubble.phase + bubble.position.y * 0.05) * 0.0004,
        Math.sin(time * 2.1 + bubble.phase + bubble.position.z * 0.1) * 0.0008
      );
      bubble.velocity.add(turbulence);
      
      // Ocean current simulation
      const currentX = Math.sin(time * 0.4 + bubble.position.z * 0.02) * 0.003;
      const currentZ = Math.cos(time * 0.3 + bubble.position.x * 0.02) * 0.003;
      bubble.velocity.x += currentX;
      bubble.velocity.z += currentZ;
      
      // Update position
      bubble.position.add(bubble.velocity);
      
      // Pressure effect - bubbles expand as they rise
      const depthFactor = Math.max(0.5, 1 + bubble.position.y * 0.008);
      const pressureSize = bubble.size * depthFactor;
      
      // Reset bubble when it reaches surface or dies
      if (bubble.position.y > 25 || bubble.life > bubble.maxLife || pressureSize > 2.0) {
        bubble.position.set(
          (Math.random() - 0.5) * 180,
          -45 + Math.random() * 15,
          (Math.random() - 0.5) * 180
        );
        bubble.velocity.set(
          (Math.random() - 0.5) * 0.015,
          0.015 + Math.random() * 0.035,
          (Math.random() - 0.5) * 0.015
        );
        bubble.life = 0;
        bubble.size = 0.08 + Math.random() * 0.35;
        bubble.maxLife = 6 + Math.random() * 18;
        bubble.phase = Math.random() * Math.PI * 2;
        bubble.type = Math.floor(Math.random() * 3);
      }
      
      // Update instance matrix
      dummy.position.copy(bubble.position);
      
      // Dynamic scaling with breathing effect
      const breathingFactor = 1 + Math.sin(time * 4 + bubble.phase) * 0.08;
      const finalSize = pressureSize * breathingFactor;
      
      // Different scaling for different bubble types
      switch (bubble.type) {
        case 0: // Small, fast bubbles
          dummy.scale.setScalar(finalSize * 0.8);
          break;
        case 1: // Medium bubbles
          dummy.scale.setScalar(finalSize);
          break;
        case 2: // Large, slow bubbles
          dummy.scale.setScalar(finalSize * 1.3);
          break;
      }
      
      // Enhanced rotation with turbulence
      dummy.rotation.x += bubble.rotationSpeed.x + Math.sin(time * 2 + bubble.phase) * 0.01;
      dummy.rotation.y += bubble.rotationSpeed.y + Math.cos(time * 1.5 + bubble.phase) * 0.01;
      dummy.rotation.z += bubble.rotationSpeed.z + Math.sin(time * 2.5 + bubble.phase) * 0.01;
      
      dummy.updateMatrix();
      bubblesRef.current.setMatrixAt(i, dummy.matrix);
    });
    
    bubblesRef.current.instanceMatrix.needsUpdate = true;
  });
  
  return (
    <instancedMesh ref={bubblesRef} args={[undefined, undefined, count]} castShadow>
      <sphereGeometry args={[1, 16, 12]} />
      <meshPhysicalMaterial
        color="#b3e5fc"
        transparent
        opacity={0.15}
        transmission={0.95}
        thickness={0.05}
        roughness={0.0}
        metalness={0.0}
        clearcoat={1.0}
        clearcoatRoughness={0.0}
        ior={1.33}
        envMapIntensity={2.0}
        // Enhanced bubble appearance
        reflectivity={0.8}
        iridescence={0.3}
        iridescenceIOR={1.3}
        iridescenceThicknessRange={[100, 400]}
      />
    </instancedMesh>
  );
}