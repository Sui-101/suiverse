import React, { useRef, useMemo, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF, Clone } from '@react-three/drei';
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
  modelUrl?: string;
  scale: number;
  rotation: THREE.Euler;
  species: number;
  groupId: number;
  wanderAngle: number;
  energy: number;
  age: number;
  // 렌더링용 실시간 위치/회전 (ref로 관리)
  renderPosition: THREE.Vector3;
  renderRotation: THREE.Euler;
  targetRotation: THREE.Euler;
  // 애니메이션 상태 추가
  isActive: boolean;
  lastUpdateTime: number;
}

// Fish models configuration with spawn weights and probabilities
const FISH_MODELS = [
  { 
    url: "/models/fish/3d_koi_orange_fish.glb", 
    scale: 0.01, 
    species: 0, 
    weight: 40,
    name: "Koi Fish"
  },
  { 
    url: "/models/fish/fish.glb", 
    scale: 0.003, 
    species: 1, 
    weight: 50,
    name: "Tropical Fish"
  },
  { 
    url: "/models/fish/weird_shark.glb", 
    scale: 0.0054, 
    species: 2, 
    weight: 10,
    name: "Shark"
  },
];

// Calculate total weight for probability distribution
const TOTAL_WEIGHT = FISH_MODELS.reduce((sum, model) => sum + model.weight, 0);

// Function to select fish model based on weighted probability
function selectFishModel(): typeof FISH_MODELS[0] {
  const random = Math.random() * TOTAL_WEIGHT;
  let weightSum = 0;
  
  for (const model of FISH_MODELS) {
    weightSum += model.weight;
    if (random <= weightSum) {
      return model;
    }
  }
  
  // Fallback to first model (should never reach here)
  return FISH_MODELS[0];
}

// Real-time Fish Model Component - 매 프레임마다 업데이트
function FishModel({ fish, visible = true }: { fish: Fish; visible?: boolean }) {
  const meshRef = useRef<THREE.Group>(null!);
  const [model, setModel] = useState<any>(null);
  const animationRef = useRef<number>(0);
  
  useEffect(() => {
    if (fish.modelUrl) {
      useGLTF.preload(fish.modelUrl);
    }
  }, [fish.modelUrl]);
  
  // 매 프레임마다 직접 물고기 위치와 회전을 업데이트 (React 상태 없음)
  useFrame((state, delta) => {
    if (!meshRef.current || !visible || !fish.isActive) return;
    
    const time = state.clock.elapsedTime;
    const smoothingFactor = Math.min(delta * 12, 1); // 부드러운 보간
    
    // 실시간 위치 보간 - React 상태 우회
    fish.renderPosition.lerp(fish.position, smoothingFactor);
    meshRef.current.position.copy(fish.renderPosition);
    
    // 실시간 회전 보간 - React 상태 우회
    fish.renderRotation.x = THREE.MathUtils.lerp(fish.renderRotation.x, fish.targetRotation.x, smoothingFactor);
    fish.renderRotation.y = THREE.MathUtils.lerp(fish.renderRotation.y, fish.targetRotation.y, smoothingFactor);
    fish.renderRotation.z = THREE.MathUtils.lerp(fish.renderRotation.z, fish.targetRotation.z, smoothingFactor);
    
    // Swimming animation - More subtle
    const swimOffset = Math.sin(time * 4 + fish.phase) * 0.02; // Reduced frequency and intensity
    fish.renderRotation.z += swimOffset;
    
    meshRef.current.rotation.copy(fish.renderRotation);
    
    // Breathing effect - More subtle
    const breathScale = 1 + Math.sin(time * 3 + fish.phase) * 0.008; // Reduced intensity
    meshRef.current.scale.setScalar(fish.scale * fish.size * breathScale);
    
    // Subtle vertical bobbing - More gentle
    const bobbingOffset = Math.sin(time * 2 + fish.phase) * 0.015; // Reduced frequency and intensity
    meshRef.current.position.y += bobbingOffset;
    
    // 애니메이션 프레임 카운터 업데이트
    animationRef.current++;
  });
  
  // 모델 로딩
  useEffect(() => {
    if (fish.modelUrl) {
      try {
        const { scene } = useGLTF(fish.modelUrl);
        setModel(scene);
      } catch (error) {
        console.warn(`Failed to load fish model: ${fish.modelUrl}`, error);
        setModel(null);
      }
    }
  }, [fish.modelUrl]);
  
  if (!visible) return null;
  
  return (
    <group ref={meshRef} castShadow receiveShadow>
      {model ? (
        <Clone object={model} />
      ) : (
        <mesh castShadow receiveShadow>
          <coneGeometry args={[0.15, 0.8, 6]} />
          <meshPhysicalMaterial
            color={fish.species === 2 ? "#666666" : fish.species === 1 ? "#ff6b35" : "#00acc1"}
            transparent
            opacity={0.9}
            emissive={fish.species === 2 ? "#333333" : "#004d5c"}
            emissiveIntensity={0.2}
            roughness={0.3}
            metalness={0.1}
            clearcoat={0.5}
            clearcoatRoughness={0.1}
          />
        </mesh>
      )}
    </group>
  );
}

export default function FishSchool({ count = 150 }: { count?: number }) {
  const groupRef = useRef<THREE.Group>(null!);
  const fishesRef = useRef<Fish[]>([]);
  const [useModels, setUseModels] = useState(true);
  const lastUpdateTime = useRef(0);
  const isUpdatingRef = useRef(false);
  
  // Initialize fish school with weighted distribution
  const initializeFishes = useMemo(() => {
    const fishArray: Fish[] = [];
    
    // Count fish by species for debugging
    const speciesCount = [0, 0, 0];
    
    for (let i = 0; i < count; i++) {
      // Select fish model based on weighted probability
      const selectedModel = selectFishModel();
      const modelIndex = selectedModel.species;
      const groupId = Math.floor(i / 15); // Groups of 15 fish
      
      // Track species distribution
      speciesCount[modelIndex]++;
      
      const initialPosition = new THREE.Vector3(
        (Math.random() - 0.5) * 80,
        (Math.random() - 0.5) * 40,
        (Math.random() - 0.5) * 80
      );
      
      const initialRotation = new THREE.Euler(0, Math.random() * Math.PI * 2, 0);
      
      fishArray.push({
        position: initialPosition.clone(),
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 0.3, // Much slower initial velocity
          (Math.random() - 0.5) * 0.15,
          (Math.random() - 0.5) * 0.3
        ),
        acceleration: new THREE.Vector3(0, 0, 0),
        maxSpeed: 0.2 + Math.random() * 0.15 + (modelIndex === 2 ? 0.1 : 0), // Sharks slightly faster
        maxForce: 0.008 + Math.random() * 0.005, // Reduced force for gentler movement
        separationRadius: 2.0 + Math.random() * 1.0 + (modelIndex === 2 ? 2.0 : 0), // Sharks need more space
        alignmentRadius: 5 + Math.random() * 2,
        cohesionRadius: 8 + Math.random() * 3,
        phase: Math.random() * Math.PI * 2,
        size: 0.8 + Math.random() * 0.4,
        modelUrl: useModels ? selectedModel.url : undefined,
        scale: selectedModel.scale,
        rotation: initialRotation.clone(),
        species: modelIndex,
        groupId: groupId,
        wanderAngle: Math.random() * Math.PI * 2,
        energy: 0.8 + Math.random() * 0.2,
        age: Math.random() * 100,
        // Real-time rendering positions - separate from React state
        renderPosition: initialPosition.clone(),
        renderRotation: initialRotation.clone(),
        targetRotation: initialRotation.clone(),
        // 애니메이션 상태 초기화
        isActive: true,
        lastUpdateTime: Date.now()
      });
    }
    
    // Log species distribution for debugging
    console.log(`Fish distribution: Koi: ${speciesCount[0]}, Tropical: ${speciesCount[1]}, Sharks: ${speciesCount[2]}`);
    
    return fishArray;
  }, [count, useModels]);
  
  useEffect(() => {
    fishesRef.current = initializeFishes;
    console.log(`Initialized ${initializeFishes.length} fish with real-time rendering`);
  }, [initializeFishes]);
  
  // Flocking behavior algorithms
  const applyForces = (fish: Fish, neighbors: Fish[]) => {
    const separation = separate(fish, neighbors);
    const alignment = align(fish, neighbors);
    const cohesion = cohesion_force(fish, neighbors);
    const avoidance = predatorAvoidance(fish, neighbors);
    const hunting = huntingBehavior(fish, neighbors);
    const wander = wanderBehavior(fish);
    
    // Species-specific behavior weights
    if (fish.species === 2) { // Shark behavior
      separation.multiplyScalar(0.5);
      alignment.multiplyScalar(0.2);
      cohesion.multiplyScalar(0.15);
      hunting.multiplyScalar(1.5);
      wander.multiplyScalar(0.5);
    } else { // Regular fish behavior
      separation.multiplyScalar(1.0);
      alignment.multiplyScalar(0.6);
      cohesion.multiplyScalar(0.8);
      avoidance.multiplyScalar(1.8);
      wander.multiplyScalar(0.25);
    }
    
    fish.acceleration.add(separation);
    fish.acceleration.add(alignment);
    fish.acceleration.add(cohesion);
    fish.acceleration.add(avoidance);
    fish.acceleration.add(hunting);
    fish.acceleration.add(wander);
  };
  
  const separate = (fish: Fish, neighbors: Fish[]): THREE.Vector3 => {
    const steer = new THREE.Vector3();
    let count = 0;
    
    neighbors.forEach(neighbor => {
      const distance = fish.position.distanceTo(neighbor.position);
      if (distance > 0 && distance < fish.separationRadius) {
        const diff = fish.position.clone().sub(neighbor.position);
        diff.normalize();
        diff.divideScalar(distance);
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
      if (distance > 0 && distance < fish.alignmentRadius && fish.species === neighbor.species) {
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
      if (distance > 0 && distance < fish.cohesionRadius && fish.groupId === neighbor.groupId) {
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
  
  const predatorAvoidance = (fish: Fish, neighbors: Fish[]): THREE.Vector3 => {
    if (fish.species === 2) return new THREE.Vector3();
    
    const steer = new THREE.Vector3();
    let count = 0;
    
    neighbors.forEach(neighbor => {
      if (neighbor.species === 2) {
        const distance = fish.position.distanceTo(neighbor.position);
        if (distance > 0 && distance < 15) {
          const diff = fish.position.clone().sub(neighbor.position);
          diff.normalize();
          diff.divideScalar(distance);
          steer.add(diff);
          count++;
        }
      }
    });
    
    if (count > 0) {
      steer.divideScalar(count);
      steer.normalize();
      steer.multiplyScalar(fish.maxSpeed * 1.0);
      steer.sub(fish.velocity);
      steer.clampLength(0, fish.maxForce * 1.2);
    }
    
    return steer;
  };
  
  const huntingBehavior = (fish: Fish, neighbors: Fish[]): THREE.Vector3 => {
    if (fish.species !== 2) return new THREE.Vector3();
    
    let closestPrey = null;
    let closestDistance = Infinity;
    
    neighbors.forEach(neighbor => {
      if (neighbor.species !== 2) {
        const distance = fish.position.distanceTo(neighbor.position);
        if (distance < closestDistance && distance < 18) {
          closestDistance = distance;
          closestPrey = neighbor;
        }
      }
    });
    
    if (closestPrey) {
      return seek(fish, closestPrey.position);
    }
    
    return new THREE.Vector3();
  };
  
  const wanderBehavior = (fish: Fish): THREE.Vector3 => {
    fish.wanderAngle += (Math.random() - 0.5) * 0.15;
    
    const circleCenter = fish.velocity.clone().normalize().multiplyScalar(1.2);
    const displacement = new THREE.Vector3(
      Math.cos(fish.wanderAngle),
      (Math.random() - 0.5) * 0.15,
      Math.sin(fish.wanderAngle)
    ).multiplyScalar(0.6);
    
    const wanderForce = circleCenter.add(displacement);
    wanderForce.clampLength(0, fish.maxForce * 0.3);
    
    return wanderForce;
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
  
  // Main animation loop - runs every frame
  useFrame((state, deltaTime) => {
    if (fishesRef.current.length === 0) return;
    
    // 프레임 드롭 방지를 위한 업데이트 플래그
    if (isUpdatingRef.current) return;
    isUpdatingRef.current = true;
    
    const time = state.clock.elapsedTime;
    const clampedDelta = Math.min(deltaTime, 1/30); // Frame stability
    const now = Date.now();
    
    // Update fish physics - every frame
    fishesRef.current.forEach((fish) => {
      // 각 물고기의 활성 상태 확인
      fish.isActive = true; // 항상 활성화 상태 유지
      fish.lastUpdateTime = now;
      
      // Reset acceleration
      fish.acceleration.set(0, 0, 0);
      
      // Apply flocking forces
      applyForces(fish, fishesRef.current);
      
      // Environmental forces - Much gentler
      const randomForce = new THREE.Vector3(
        (Math.random() - 0.5) * 0.001, // Reduced randomness
        (Math.random() - 0.5) * 0.0005,
        (Math.random() - 0.5) * 0.001
      );
      fish.acceleration.add(randomForce);
      
      // Ocean current simulation - Gentler
      const currentForce = new THREE.Vector3(
        Math.sin(time * 0.15 + fish.phase) * 0.0003, // Reduced current strength
        Math.cos(time * 0.1 + fish.phase) * 0.0001,
        Math.sin(time * 0.12 + fish.phase) * 0.0003
      );
      fish.acceleration.add(currentForce);
      
      // Physics update - Slower movement
      fish.velocity.add(fish.acceleration.clone().multiplyScalar(clampedDelta * 8)); // Reduced from 20 to 8
      fish.velocity.clampLength(0, fish.maxSpeed);
      fish.position.add(fish.velocity.clone().multiplyScalar(clampedDelta * 8)); // Reduced from 20 to 8
      
      // Rotation update - FIXED: Fish now face forward in movement direction
      if (fish.velocity.length() > 0.02) {
        // Correct orientation: fish faces the direction it's moving
        const targetRotationY = Math.atan2(fish.velocity.x, fish.velocity.z); // Fixed: removed negative signs
        fish.targetRotation.y = targetRotationY;
        
        const pitch = Math.atan2(fish.velocity.y, Math.sqrt(fish.velocity.x * fish.velocity.x + fish.velocity.z * fish.velocity.z));
        fish.targetRotation.x = pitch * 0.2; // Fixed: removed negative sign and reduced intensity
      }
      
      // Boundary wrapping
      wrapAroundBounds(fish);
      
      // Biological factors
      fish.energy = Math.max(0.1, fish.energy - clampedDelta * 0.003);
      fish.age += clampedDelta;
    });
    
    // 업데이트 완료
    isUpdatingRef.current = false;
  });
  
  return (
    <group ref={groupRef}>
      {fishesRef.current.map((fish, index) => (
        useModels ? (
          <FishModel key={index} fish={fish} />
        ) : (
          <mesh
            key={index}
            position={fish.renderPosition}
            rotation={fish.renderRotation}
            scale={fish.scale * fish.size}
            castShadow
          >
            <coneGeometry args={[0.15, 0.8, 6]} />
            <meshPhysicalMaterial
              color={fish.species === 2 ? "#666666" : fish.species === 1 ? "#ff6b35" : "#00acc1"}
              transparent
              opacity={0.85}
              emissive={fish.species === 2 ? "#333333" : "#004d5c"}
              emissiveIntensity={0.3}
              roughness={0.3}
              metalness={0.2}
              clearcoat={0.5}
              clearcoatRoughness={0.1}
            />
          </mesh>
        )
      ))}
    </group>
  );
}

// Preload fish models with logging
FISH_MODELS.forEach(model => {
  try {
    useGLTF.preload(model.url);
    console.log(`Preloading ${model.name} model...`);
  } catch (error) {
    console.warn(`Failed to preload ${model.name} model: ${model.url}`, error);
  }
});