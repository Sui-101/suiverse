'use client';

import {
  Environment,
  Sparkles,
  shaderMaterial,
  useTexture,
} from '@react-three/drei';
import { extend, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import Bubbles from './ocean/Bubbles';
import FishSchool from './ocean/FishSchool';

// Epic Ocean Shader Material
const EpicOceanMaterial = shaderMaterial(
  {
    time: 0,
    colorTop: new THREE.Color('#4dd0e1'),
    colorBottom: new THREE.Color('#001122'),
    colorDeep: new THREE.Color('#000811'),
    waveHeight: 0.15,
    waveSpeed: 0.8,
    foamIntensity: 0.3,
  },
  // Vertex Shader
  `
    uniform float time;
    uniform float waveHeight;
    uniform float waveSpeed;
    varying vec3 vPosition;
    varying vec3 vNormal;
    varying vec2 vUv;
    varying float vWave;
    
    float wave(vec2 p) {
      return sin(p.x * 2.0 + time * waveSpeed) * 
             sin(p.y * 1.5 + time * waveSpeed * 0.8) * 
             cos(p.x * 0.8 + p.y * 1.2 + time * waveSpeed * 0.6);
    }
    
    void main() {
      vUv = uv;
      vPosition = position;
      
      vec3 pos = position;
      float displacement = wave(pos.xy) * waveHeight;
      pos.z += displacement;
      vWave = displacement;
      
      // Calculate normals for realistic lighting
      float dx = wave(vec2(pos.x + 0.1, pos.y)) - wave(vec2(pos.x - 0.1, pos.y));
      float dy = wave(vec2(pos.x, pos.y + 0.1)) - wave(vec2(pos.x, pos.y - 0.1));
      vNormal = normalize(vec3(-dx * 5.0, -dy * 5.0, 1.0));
      
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  // Fragment Shader
  `
    uniform float time;
    uniform vec3 colorTop;
    uniform vec3 colorBottom;
    uniform vec3 colorDeep;
    uniform float foamIntensity;
    varying vec3 vPosition;
    varying vec3 vNormal;
    varying vec2 vUv;
    varying float vWave;
    
    void main() {
      float depth = clamp((vPosition.z + 10.0) / 20.0, 0.0, 1.0);
      vec3 color = mix(colorDeep, colorBottom, depth);
      color = mix(color, colorTop, pow(depth, 1.5));
      
      // Dynamic foam effect
      float foam = smoothstep(0.7, 1.0, sin(vPosition.x * 8.0 + time * 2.0) * 
                                      sin(vPosition.y * 6.0 + time * 1.8));
      foam *= smoothstep(0.1, 0.3, vWave);
      color = mix(color, vec3(0.9, 0.95, 1.0), foam * foamIntensity);
      
      // Advanced lighting
      vec3 lightDir = normalize(vec3(1.0, 1.0, 0.8));
      float diffuse = max(dot(vNormal, lightDir), 0.0);
      float specular = pow(max(dot(reflect(-lightDir, vNormal), vec3(0.0, 0.0, 1.0)), 0.0), 32.0);
      
      color *= 0.6 + diffuse * 0.4;
      color += vec3(specular * 0.3);
      
      // Depth-based alpha
      float alpha = 0.85 + depth * 0.15;
      
      gl_FragColor = vec4(color, alpha);
    }
  `
);

// Caustics shader for underwater light patterns
const CausticsMaterial = shaderMaterial(
  {
    time: 0,
    intensity: 0.3,
  },
  `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  `
    uniform float time;
    uniform float intensity;
    varying vec2 vUv;
    
    float caustics(vec2 uv, float t) {
      vec2 p = uv * 8.0;
      float c = 0.0;
      c += sin(p.x * 2.0 + t * 2.0) * sin(p.y * 1.5 + t * 1.5);
      c += sin(p.x * 1.2 + t * 1.8) * sin(p.y * 2.1 + t * 2.1);
      c += sin(p.x * 3.1 + t * 1.3) * sin(p.y * 0.8 + t * 1.7);
      return c * 0.3 + 0.5;
    }
    
    void main() {
      float c = caustics(vUv, time);
      vec3 color = vec3(0.4, 0.8, 1.0) * c * intensity;
      gl_FragColor = vec4(color, c * 0.5);
    }
  `
);

extend({ EpicOceanMaterial, CausticsMaterial });

// Underwater Particle System
function UnderwaterParticles() {
  const particlesRef = useRef<THREE.Points>(null!);
  const particleCount = 1500;
  
  const particles = useMemo(() => {
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 200;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 100;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 200;
      
      velocities[i * 3] = (Math.random() - 0.5) * 0.02;
      velocities[i * 3 + 1] = Math.random() * 0.01 + 0.005;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.02;
      
      sizes[i] = Math.random() * 0.5 + 0.1;
    }
    
    return { positions, velocities, sizes };
  }, []);
  
  useFrame((state) => {
    if (!particlesRef.current) return;
    
    const positions = particlesRef.current.geometry.attributes.position.array as Float32Array;
    
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] += particles.velocities[i * 3];
      positions[i * 3 + 1] += particles.velocities[i * 3 + 1];
      positions[i * 3 + 2] += particles.velocities[i * 3 + 2];
      
      if (positions[i * 3 + 1] > 50) {
        positions[i * 3 + 1] = -50;
        positions[i * 3] = (Math.random() - 0.5) * 200;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 200;
      }
    }
    
    particlesRef.current.geometry.attributes.position.needsUpdate = true;
  });
  
  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={particles.positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-size"
          count={particleCount}
          array={particles.sizes}
          itemSize={1}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.1}
        sizeAttenuation={true}
        color="#4dd0e1"
        transparent
        opacity={0.6}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// Animated Ocean Surface
function EpicOceanSurface() {
  const meshRef = useRef<THREE.Mesh>(null!);
  
  useFrame((state) => {
    if (meshRef.current && meshRef.current.material) {
      (meshRef.current.material as any).uniforms.time.value = state.clock.elapsedTime;
    }
  });
  
  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 15, 0]}>
      <planeGeometry args={[300, 300, 256, 256]} />
      {/* @ts-ignore */}
      <epicOceanMaterial transparent />
    </mesh>
  );
}

// Caustics Effect
function CausticsEffect() {
  const causticsRef = useRef<THREE.Mesh>(null!);
  
  useFrame((state) => {
    if (causticsRef.current && causticsRef.current.material) {
      (causticsRef.current.material as any).uniforms.time.value = state.clock.elapsedTime * 0.5;
    }
  });
  
  return (
    <mesh ref={causticsRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -10, 0]}>
      <planeGeometry args={[400, 400]} />
      {/* @ts-ignore */}
      <causticsMaterial transparent blending={THREE.AdditiveBlending} />
    </mesh>
  );
}

// Advanced Fish School with Flocking Behavior
function AdvancedFishSchool() {
  const fishCount = 80;
  const fishRef = useRef<THREE.InstancedMesh>(null!);
  
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const fishData = useMemo(() => {
    return Array.from({ length: fishCount }, (_, i) => ({
      phase: i * 0.1,
      speed: 0.5 + Math.random() * 0.5,
      radius: 30 + Math.random() * 20,
      height: Math.random() * 10 - 5,
    }));
  }, []);
  
  useFrame((state) => {
    if (!fishRef.current) return;
    
    fishData.forEach((fish, i) => {
      const time = state.clock.elapsedTime * fish.speed + fish.phase;
      const x = Math.cos(time * 0.3) * fish.radius;
      const y = fish.height + Math.sin(time * 0.2) * 3;
      const z = Math.sin(time * 0.3) * fish.radius;
      
      dummy.position.set(x, y, z);
      dummy.rotation.y = Math.atan2(-Math.sin(time * 0.3), -Math.cos(time * 0.3));
      dummy.rotation.x = Math.sin(time * 0.2) * 0.1;
      dummy.updateMatrix();
      
      fishRef.current.setMatrixAt(i, dummy.matrix);
    });
    
    fishRef.current.instanceMatrix.needsUpdate = true;
  });
  
  return (
    <instancedMesh ref={fishRef} args={[undefined, undefined, fishCount]}>
      <coneGeometry args={[0.3, 1.5, 6]} />
      <meshPhysicalMaterial
        color="#00bcd4"
        transparent
        opacity={0.8}
        emissive="#006064"
        emissiveIntensity={0.3}
        roughness={0.2}
        metalness={0.1}
      />
    </instancedMesh>
  );
}

// Main Ocean Background Component
export default function OceanBackground() {
  const [normal] = useTexture(['/textures/waternormals.jpg']);
  normal.wrapS = normal.wrapT = THREE.RepeatWrapping;
  normal.repeat.set(8, 8);

  const domeGeo = useMemo(() => new THREE.SphereGeometry(1, 64, 64), []);

  return (
    <>
      {/* Epic Ocean Surface */}
      <EpicOceanSurface />
      
      {/* Underwater Caustics */}
      <CausticsEffect />
      
      {/* Gradient Dome Background */}
      <mesh geometry={domeGeo} scale={800}>
        <meshBasicMaterial 
          color="#001122" 
          side={THREE.BackSide}
          fog={false}
        />
      </mesh>

      {/* Advanced Lighting Setup */}
      <ambientLight intensity={0.4} color="#4dd0e1" />
      <directionalLight
        position={[100, 200, 100]}
        intensity={1.5}
        color="#ffffff"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={500}
        shadow-camera-left={-100}
        shadow-camera-right={100}
        shadow-camera-top={100}
        shadow-camera-bottom={-100}
      />
      <pointLight position={[0, 30, 0]} intensity={0.8} color="#00ffff" distance={200} />
      <spotLight
        position={[50, 100, 50]}
        angle={0.3}
        penumbra={0.5}
        intensity={1.2}
        color="#4dd0e1"
        castShadow
      />

      {/* Environment and Atmosphere */}
      <Environment
        files="https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/kiara_1_dawn_1k.hdr"
        background={false}
        blur={0.8}
      />
      
      <fogExp2 attach="fog" args={['#001133', 0.008]} />

      {/* Particle Systems */}
      <UnderwaterParticles />
      
      <Sparkles
        count={500}
        size={2}
        scale={[200, 50, 200]}
        color="#4dd0e1"
        opacity={0.4}
        speed={0.3}
      />

      {/* Marine Life */}
      <Bubbles />
      <AdvancedFishSchool />
      <FishSchool />
    </>
  );
}