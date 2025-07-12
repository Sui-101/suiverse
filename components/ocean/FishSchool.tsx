import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface Fish {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  acceleration: THREE.Vector3;
  maxSpeed: number;
  maxForce: number;
  separationRadius: number;
  alignmentRadius: number;
  cohesionRadius: number;
  phase: number;
  size: number;
}

export default function FishSchool({ count = 120 }: { count?: number }) {
  const fishRef = useRef<THREE.InstancedMesh>(null!);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  const fishes = useMemo(() => {
    const fishArray: Fish[] = [];
    
    for (let i = 0; i < count; i++) {
      fishArray.push({
        position: new THREE.Vector3(
          (Math.random() - 0.5) * 80,
          (Math.random() - 0.5) * 40,
          (Math.random() - 0.5) * 80
        ),
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 2,
          (Math.random() - 0.5) * 1,
          (Math.random() - 0.5) * 2
        ),
        acceleration: new THREE.Vector3(0, 0, 0),
        maxSpeed: 1.5 + Math.random() * 1,
        maxForce: 0.03 + Math.random() * 0.02,
        separationRadius: 3 + Math.random() * 2,
        alignmentRadius: 8 + Math.random() * 4,
        cohesionRadius: 12 + Math.random() * 6,
        phase: Math.random() * Math.PI * 2,
        size: 0.8 + Math.random() * 0.4
      });
    }
    
    return fishArray;
  }, [count]);
  
  // Boids flocking behavior
  const applyForces = (fish: Fish, neighbors: Fish[]) => {
    const separation = separate(fish, neighbors);
    const alignment = align(fish, neighbors);
    const cohesion = cohesion_force(fish, neighbors);
    
    // Weight the forces
    separation.multiplyScalar(1.5);
    alignment.multiplyScalar(1.0);
    cohesion.multiplyScalar(1.0);
    
    fish.acceleration.add(separation);
    fish.acceleration.add(alignment);
    fish.acceleration.add(cohesion);
  };
  
  const separate = (fish: Fish, neighbors: Fish[]): THREE.Vector3 => {
    const steer = new THREE.Vector3();
    let count = 0;
    
    neighbors.forEach(neighbor => {
      const distance = fish.position.distanceTo(neighbor.position);
      if (distance > 0 && distance < fish.separationRadius) {
        const diff = fish.position.clone().sub(neighbor.position);
        diff.normalize();
        diff.divideScalar(distance); // Weight by distance
        steer.add(diff);
        count++;
      }
    });
    
    if (count > 0) {
      steer.divideScalar(count);
      steer.normalize();
      steer.multiplyScalar(fish.maxSpeed);
      steer.sub(fish.velocity);
      steer.clampLength(0, fish.maxForce);
    }
    
    return steer;
  };
  
  const align = (fish: Fish, neighbors: Fish[]): THREE.Vector3 => {
    const sum = new THREE.Vector3();
    let count = 0;
    
    neighbors.forEach(neighbor => {
      const distance = fish.position.distanceTo(neighbor.position);
      if (distance > 0 && distance < fish.alignmentRadius) {
        sum.add(neighbor.velocity);
        count++;
      }
    });
    
    if (count > 0) {
      sum.divideScalar(count);
      sum.normalize();
      sum.multiplyScalar(fish.maxSpeed);
      const steer = sum.sub(fish.velocity);
      steer.clampLength(0, fish.maxForce);
      return steer;
    }
    
    return new THREE.Vector3();
  };
  
  const cohesion_force = (fish: Fish, neighbors: Fish[]): THREE.Vector3 => {
    const sum = new THREE.Vector3();
    let count = 0;
    
    neighbors.forEach(neighbor => {
      const distance = fish.position.distanceTo(neighbor.position);
      if (distance > 0 && distance < fish.cohesionRadius) {
        sum.add(neighbor.position);
        count++;
      }
    });
    
    if (count > 0) {
      sum.divideScalar(count);
      return seek(fish, sum);
    }
    
    return new THREE.Vector3();
  };
  
  const seek = (fish: Fish, target: THREE.Vector3): THREE.Vector3 => {
    const desired = target.clone().sub(fish.position);
    desired.normalize();
    desired.multiplyScalar(fish.maxSpeed);
    
    const steer = desired.sub(fish.velocity);
    steer.clampLength(0, fish.maxForce);
    return steer;
  };
  
  const wrapAroundBounds = (fish: Fish) => {
    const bounds = 60;
    
    if (fish.position.x > bounds) fish.position.x = -bounds;
    if (fish.position.x < -bounds) fish.position.x = bounds;
    if (fish.position.y > bounds/2) fish.position.y = -bounds/2;
    if (fish.position.y < -bounds/2) fish.position.y = bounds/2;
    if (fish.position.z > bounds) fish.position.z = -bounds;
    if (fish.position.z < -bounds) fish.position.z = bounds;
  };
  
  useFrame((state) => {
    if (!fishRef.current) return;
    
    const time = state.clock.elapsedTime;
    
    // Update each fish
    fishes.forEach((fish, i) => {
      // Reset acceleration
      fish.acceleration.set(0, 0, 0);
      
      // Apply flocking forces
      applyForces(fish, fishes);
      
      // Add some randomness and current flow
      const randomForce = new THREE.Vector3(
        (Math.random() - 0.5) * 0.01,
        (Math.random() - 0.5) * 0.005,
        (Math.random() - 0.5) * 0.01
      );
      fish.acceleration.add(randomForce);
      
      // Add ocean current
      const currentForce = new THREE.Vector3(
        Math.sin(time * 0.5 + fish.phase) * 0.002,
        Math.cos(time * 0.3 + fish.phase) * 0.001,
        Math.sin(time * 0.4 + fish.phase) * 0.002
      );
      fish.acceleration.add(currentForce);
      
      // Update physics
      fish.velocity.add(fish.acceleration);
      fish.velocity.clampLength(0, fish.maxSpeed);
      fish.position.add(fish.velocity);
      
      // Wrap around boundaries
      wrapAroundBounds(fish);
      
      // Update instance matrix
      dummy.position.copy(fish.position);
      
      // Orient fish towards movement direction
      if (fish.velocity.length() > 0.1) {
        dummy.lookAt(
          fish.position.x + fish.velocity.x,
          fish.position.y + fish.velocity.y,
          fish.position.z + fish.velocity.z
        );
      }
      
      // Add slight body wave motion
      dummy.rotation.z += Math.sin(time * 8 + fish.phase) * 0.1;
      
      // Scale based on fish size
      dummy.scale.setScalar(fish.size);
      
      dummy.updateMatrix();
      fishRef.current.setMatrixAt(i, dummy.matrix);
    });
    
    fishRef.current.instanceMatrix.needsUpdate = true;
  });
  
  return (
    <instancedMesh ref={fishRef} args={[undefined, undefined, count]} castShadow>
      <coneGeometry args={[0.25, 1.2, 6]} />
      <meshPhysicalMaterial
        color="#00acc1"
        transparent
        opacity={0.85}
        emissive="#004d5c"
        emissiveIntensity={0.3}
        roughness={0.3}
        metalness={0.2}
        clearcoat={0.5}
        clearcoatRoughness={0.1}
      />
    </instancedMesh>
  );
}