import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface Bubble {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  size: number;
  life: number;
  maxLife: number;
  wobble: number;
  phase: number;
}

export default function Bubbles({ count = 200 }: { count?: number }) {
  const bubblesRef = useRef<THREE.InstancedMesh>(null!);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  const bubbles = useMemo(() => {
    const bubbleArray: Bubble[] = [];
    
    for (let i = 0; i < count; i++) {
      const maxLife = 15 + Math.random() * 10;
      bubbleArray.push({
        position: new THREE.Vector3(
          (Math.random() - 0.5) * 100,
          -30 - Math.random() * 20,
          (Math.random() - 0.5) * 100
        ),
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 0.2,
          0.3 + Math.random() * 0.5,
          (Math.random() - 0.5) * 0.2
        ),
        size: 0.1 + Math.random() * 0.4,
        life: Math.random() * maxLife,
        maxLife,
        wobble: Math.random() * 2,
        phase: Math.random() * Math.PI * 2
      });
    }
    
    return bubbleArray;
  }, [count]);
  
  useFrame((state) => {
    if (!bubblesRef.current) return;
    
    const time = state.clock.elapsedTime;
    
    bubbles.forEach((bubble, i) => {
      // Update bubble physics
      bubble.life += 0.016; // Assuming 60 FPS
      
      // Add wobble movement
      const wobbleX = Math.sin(time * bubble.wobble + bubble.phase) * 0.02;
      const wobbleZ = Math.cos(time * bubble.wobble * 0.8 + bubble.phase) * 0.02;
      
      bubble.velocity.x += wobbleX;
      bubble.velocity.z += wobbleZ;
      
      // Apply buoyancy and drag
      bubble.velocity.y += 0.005; // Buoyancy
      bubble.velocity.multiplyScalar(0.995); // Drag
      
      // Update position
      bubble.position.add(bubble.velocity);
      
      // Reset bubble if it reaches surface or dies
      if (bubble.position.y > 40 || bubble.life > bubble.maxLife) {
        bubble.position.set(
          (Math.random() - 0.5) * 100,
          -30 - Math.random() * 20,
          (Math.random() - 0.5) * 100
        );
        bubble.velocity.set(
          (Math.random() - 0.5) * 0.2,
          0.3 + Math.random() * 0.5,
          (Math.random() - 0.5) * 0.2
        );
        bubble.life = 0;
        bubble.size = 0.1 + Math.random() * 0.4;
        bubble.wobble = Math.random() * 2;
        bubble.phase = Math.random() * Math.PI * 2;
      }
      
      // Update instance matrix
      dummy.position.copy(bubble.position);
      
      // Bubble grows slightly as it rises
      const growthFactor = 1 + (bubble.life / bubble.maxLife) * 0.3;
      const finalSize = bubble.size * growthFactor;
      
      dummy.scale.setScalar(finalSize);
      
      // Slight rotation for more natural look
      dummy.rotation.x = time * 0.5 + bubble.phase;
      dummy.rotation.y = time * 0.3 + bubble.phase * 0.8;
      
      dummy.updateMatrix();
      bubblesRef.current.setMatrixAt(i, dummy.matrix);
    });
    
    bubblesRef.current.instanceMatrix.needsUpdate = true;
  });
  
  return (
    <instancedMesh ref={bubblesRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 8, 6]} />
      <meshPhysicalMaterial
        color="#ffffff"
        transparent
        opacity={0.3}
        transmission={0.9}
        thickness={0.1}
        roughness={0.0}
        metalness={0.0}
        clearcoat={1.0}
        clearcoatRoughness={0.0}
        ior={1.33}
        envMapIntensity={1.0}
      />
    </instancedMesh>
  );
}