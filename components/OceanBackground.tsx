import React, { useRef, useMemo, Suspense } from 'react';
import { useFrame, extend } from '@react-three/fiber';
import { shaderMaterial } from '@react-three/drei';
import * as THREE from 'three';
import FishSchool from './ocean/FishSchool';

// Enhanced Ocean Shader Material with Fog Integration
const EpicOceanMaterial = shaderMaterial(
  // Uniforms - Deep ocean colors with fog parameters
  {
    time: 0,
    resolution: new THREE.Vector2(1024, 1024),
    color: new THREE.Color(0.08, 0.35, 0.65), // Deep ocean blue
    deepColor: new THREE.Color(0.02, 0.15, 0.35), // Very deep ocean blue
    foamColor: new THREE.Color(0.85, 0.92, 0.98), // Natural foam white
    sunDirection: new THREE.Vector3(0.7, 0.7, 0.0),
    distortionScale: 15.0,
    waveHeight: 1.5,
    waveSpeed: 0.4,
    transparency: 0.85,
    normalScale: 1.0,
    reflection: 0.3,
    refraction: 0.25,
    foamIntensity: 0.6,
    causticsStrength: 0.4,
    brightness: 0.9,
    ambient: 0.2,
    // Fog parameters
    fogColor: new THREE.Color(0.2, 0.4, 0.6), // Atmospheric fog color
    fogNear: 30.0,
    fogFar: 200.0,
    fogDensity: 0.015,
  },
  // Vertex Shader
  `
    uniform float time;
    uniform float distortionScale;
    uniform float waveHeight;
    uniform float waveSpeed;
    
    varying vec2 vUv;
    varying vec3 vWorldPosition;
    varying vec3 vViewPosition;
    varying vec3 vNormal;
    varying float vElevation;
    varying vec3 vEyeVector;
    varying float vDistance; // For fog calculation
    
    vec4 permute(vec4 x) {
      return mod(((x*34.0)+1.0)*x, 289.0);
    }
    
    float snoise(vec3 v) {
      const vec2 C = vec2(1.0/6.0, 1.0/3.0);
      const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
      
      vec3 i = floor(v + dot(v, C.yyy));
      vec3 x0 = v - i + dot(i, C.xxx);
      
      vec3 g = step(x0.yzx, x0.xyz);
      vec3 l = 1.0 - g;
      vec3 i1 = min(g.xyz, l.zxy);
      vec3 i2 = max(g.xyz, l.zxy);
      
      vec3 x1 = x0 - i1 + C.xxx;
      vec3 x2 = x0 - i2 + C.yyy;
      vec3 x3 = x0 - D.yyy;
      
      vec3 p = permute(permute(permute(i.z + vec3(0.0, i1.z, i2.z)) + i.y + vec3(0.0, i1.y, i2.y)) + i.x + vec3(0.0, i1.x, i2.x));
      
      vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x1,x1), dot(x2,x2)), 0.0);
      m = m*m;
      
      vec3 x = 2.0 * fract(p * C.www) - 1.0;
      vec3 h = abs(x) - 0.5;
      vec3 ox = floor(x + 0.5);
      vec3 a0 = x - ox;
      
      m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
      
      vec3 g_grad = vec3(0.0);
      g_grad.x = a0.x * x0.x + h.x * x0.y;
      g_grad.yz = a0.yz * x12.xz + h.yz * x12.yw;
      
      return 130.0 * dot(m, g_grad);
    }
    
    void main() {
      vUv = uv;
      
      vec3 pos = position;
      
      // Enhanced multi-layer waves for realism
      float wave1 = sin(pos.x * 0.02 + time * waveSpeed) * waveHeight;
      float wave2 = sin(pos.z * 0.025 + time * waveSpeed * 1.2) * waveHeight * 0.7;
      float wave3 = sin((pos.x + pos.z) * 0.015 + time * waveSpeed * 0.8) * waveHeight * 0.4;
      
      // Add noise for more natural movement
      float noiseValue = snoise(vec3(pos.x * 0.008, time * 0.3, pos.z * 0.008)) * waveHeight * 0.3;
      
      vElevation = wave1 + wave2 + wave3 + noiseValue;
      pos.y += vElevation;
      
      // Calculate normals for lighting
      float dx = cos(pos.x * 0.02 + time * waveSpeed) * 0.02 * waveHeight;
      float dz = cos(pos.z * 0.025 + time * waveSpeed * 1.2) * 0.025 * waveHeight * 0.7;
      vNormal = normalize(vec3(-dx, 1.0, -dz));
      
      vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
      vWorldPosition = worldPosition.xyz;
      
      vec4 viewPosition = viewMatrix * worldPosition;
      vViewPosition = viewPosition.xyz;
      vEyeVector = normalize(vWorldPosition - cameraPosition);
      
      // Calculate distance from camera for fog
      vDistance = length(cameraPosition - vWorldPosition);
      
      gl_Position = projectionMatrix * viewPosition;
    }
  `,
  // Fragment Shader with Fog
  `
    uniform float time;
    uniform vec2 resolution;
    uniform vec3 color;
    uniform vec3 deepColor;
    uniform vec3 foamColor;
    uniform vec3 sunDirection;
    uniform float transparency;
    uniform float reflection;
    uniform float refraction;
    uniform float foamIntensity;
    uniform float causticsStrength;
    uniform float brightness;
    uniform float ambient;
    // Fog uniforms
    uniform vec3 fogColor;
    uniform float fogNear;
    uniform float fogFar;
    uniform float fogDensity;
    
    varying vec2 vUv;
    varying vec3 vWorldPosition;
    varying vec3 vViewPosition;
    varying vec3 vNormal;
    varying float vElevation;
    varying vec3 vEyeVector;
    varying float vDistance;
    
    void main() {
      vec3 normal = normalize(vNormal);
      vec3 lightDir = normalize(sunDirection);
      vec3 viewDir = normalize(cameraPosition - vWorldPosition);
      
      // Enhanced lighting calculations
      float NdotL = max(dot(normal, lightDir), 0.0);
      float diffuse = NdotL * 0.8 + ambient;
      
      // Specular reflection
      vec3 halfVector = normalize(lightDir + viewDir);
      float NdotH = max(dot(normal, halfVector), 0.0);
      float specular = pow(NdotH, 64.0) * reflection;
      
      // Fresnel effect
      float fresnelValue = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.0);
      
      // Enhanced caustics pattern
      vec2 causticsUv1 = vUv * 8.0 + time * 0.05;
      vec2 causticsUv2 = vUv * 12.0 + time * 0.08;
      
      float caustics1 = sin(causticsUv1.x * 6.28) * sin(causticsUv1.y * 6.28);
      float caustics2 = sin(causticsUv2.x * 8.0 + time * 0.1) * sin(causticsUv2.y * 8.0 + time * 0.08);
      
      float causticsPattern = (caustics1 + caustics2) * 0.25 + 0.5;
      causticsPattern = max(causticsPattern, 0.2) * causticsStrength;
      
      // Foam effect on wave peaks
      float foamFactor = smoothstep(0.8, 2.0, vElevation) * foamIntensity;
      float foamNoise = sin(vUv.x * 15.0 + time * 1.5) * sin(vUv.y * 15.0 + time * 1.2) * 0.5 + 0.5;
      foamFactor *= foamNoise;
      
      // Subsurface scattering for depth
      float subsurface = pow(max(dot(-lightDir, viewDir), 0.0), 3.0) * 0.4;
      
      // Base ocean color with depth variation
      vec3 baseColor = mix(deepColor, color, diffuse);
      baseColor = mix(baseColor, color * 1.1, subsurface);
      
      // Ocean lighting combination
      vec3 lighting = baseColor * (diffuse + subsurface) + 
                     vec3(1.0) * specular * 0.4 + 
                     vec3(causticsPattern) * vec3(0.3, 0.6, 0.9);
      
      // Apply realistic brightness
      lighting *= brightness;
      
      // Apply foam
      lighting = mix(lighting, foamColor, foamFactor);
      
      // Deep ocean color - maintain ocean depth
      lighting = max(lighting, vec3(0.05, 0.2, 0.4)); // Deep ocean minimum
      
      // ===== FOG CALCULATION =====
      // Exponential fog with distance
      float fogFactor = 1.0 - exp(-fogDensity * vDistance);
      
      // Linear fog for smoother transition
      float linearFog = smoothstep(fogNear, fogFar, vDistance);
      
      // Combine exponential and linear fog
      float finalFogFactor = mix(fogFactor, linearFog, 0.6);
      finalFogFactor = clamp(finalFogFactor, 0.0, 0.9); // Don't completely obscure
      
      // Atmospheric perspective - objects get bluer and lighter with distance
      vec3 atmosphericColor = mix(fogColor, vec3(0.4, 0.6, 0.8), 0.3);
      
      // Apply fog to the lighting
      lighting = mix(lighting, atmosphericColor, finalFogFactor);
      
      // Adjust transparency with fog
      float alpha = mix(transparency, 0.95, fresnelValue * 0.1);
      alpha = mix(alpha, 0.7, finalFogFactor * 0.3); // More transparent in fog
      
      gl_FragColor = vec4(lighting, alpha);
    }
  `
);

// Enhanced Caustics Material with Fog
const CausticsMaterial = shaderMaterial(
  {
    time: 0,
    intensity: 0.6,
    speed: 0.5,
    scale: 7.0,
    color: new THREE.Color(0.3, 0.6, 0.9),
    // Fog parameters for caustics
    fogColor: new THREE.Color(0.2, 0.4, 0.6),
    fogNear: 25.0,
    fogFar: 150.0,
  },
  `
    varying vec2 vUv;
    varying float vDistance;
    
    void main() {
      vUv = uv;
      vec4 worldPosition = modelMatrix * vec4(position, 1.0);
      vDistance = length(cameraPosition - worldPosition.xyz);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  `
    uniform float time;
    uniform float intensity;
    uniform float speed;
    uniform float scale;
    uniform vec3 color;
    uniform vec3 fogColor;
    uniform float fogNear;
    uniform float fogFar;
    
    varying vec2 vUv;
    varying float vDistance;
    
    void main() {
      vec2 uv = vUv * scale;
      
      float c1 = sin(uv.x + time * speed * 2.0) * sin(uv.y + time * speed * 1.8);
      float c2 = sin(uv.x * 1.3 - time * speed * 1.5) * sin(uv.y * 1.7 - time * speed * 2.2);
      float c3 = sin(uv.x * 0.7 + time * speed * 3.0) * sin(uv.y * 0.9 + time * speed * 2.8);
      
      float caustics = (c1 + c2 + c3) * 0.33 * intensity;
      caustics = max(caustics, 0.0);
      
      // Apply fog to caustics
      float fogFactor = smoothstep(fogNear, fogFar, vDistance);
      vec3 finalColor = mix(color * caustics, fogColor * 0.3, fogFactor);
      float finalAlpha = mix(caustics * 0.8, 0.1, fogFactor);
      
      gl_FragColor = vec4(finalColor, finalAlpha);
    }
  `
);

extend({ EpicOceanMaterial, CausticsMaterial });

// Enhanced Underwater Particles with Fog
function UnderwaterParticles() {
  const particlesRef = useRef();
  const particleCount = 1500;
  
  const particles = useMemo(() => {
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    const phases = new Float32Array(particleCount);
    
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 200;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 100;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 200;
      
      velocities[i * 3] = (Math.random() - 0.5) * 0.02;
      velocities[i * 3 + 1] = Math.random() * 0.012 + 0.006;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.02;
      
      sizes[i] = Math.random() * 0.6 + 0.2;
      phases[i] = Math.random() * Math.PI * 2;
    }
    
    return { positions, velocities, sizes, phases };
  }, []);
  
  const particleMaterial = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {
      time: { value: 0 },
      color: { value: new THREE.Color(0.4, 0.7, 1.0) },
      fogColor: { value: new THREE.Color(0.2, 0.4, 0.6) },
      fogNear: { value: 30.0 },
      fogFar: { value: 120.0 },
    },
    vertexShader: `
      uniform float time;
      attribute float size;
      attribute float phase;
      varying float vOpacity;
      varying float vDistance;
      
      void main() {
        vOpacity = sin(time + phase) * 0.2 + 0.6;
        
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = size * (300.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
        
        // Calculate distance for fog
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vDistance = length(cameraPosition - worldPosition.xyz);
      }
    `,
    fragmentShader: `
      uniform vec3 color;
      uniform vec3 fogColor;
      uniform float fogNear;
      uniform float fogFar;
      varying float vOpacity;
      varying float vDistance;
      
      void main() {
        float dist = length(gl_PointCoord - vec2(0.5));
        if (dist > 0.5) discard;
        
        float alpha = (1.0 - dist * 2.0) * vOpacity * 0.5;
        
        // Apply fog to particles
        float fogFactor = smoothstep(fogNear, fogFar, vDistance);
        vec3 finalColor = mix(color, fogColor * 0.8, fogFactor);
        float finalAlpha = mix(alpha, alpha * 0.2, fogFactor);
        
        gl_FragColor = vec4(finalColor, finalAlpha);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
  }), []);
  
  useFrame((state) => {
    if (!particlesRef.current) return;
    
    particleMaterial.uniforms.time.value = state.clock.elapsedTime;
    
    const positions = particlesRef.current.geometry.attributes.position.array;
    
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] += particles.velocities[i * 3];
      positions[i * 3 + 1] += particles.velocities[i * 3 + 1];
      positions[i * 3 + 2] += particles.velocities[i * 3 + 2];
      
      if (positions[i * 3 + 1] > 50) {
        positions[i * 3 + 1] = -50;
        positions[i * 3] = (Math.random() - 0.5) * 200;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 200;
      }
      
      positions[i * 3] += Math.sin(state.clock.elapsedTime * 0.4 + particles.phases[i]) * 0.012;
      positions[i * 3 + 2] += Math.cos(state.clock.elapsedTime * 0.25 + particles.phases[i]) * 0.012;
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
        <bufferAttribute
          attach="attributes-phase"
          count={particleCount}
          array={particles.phases}
          itemSize={1}
        />
      </bufferGeometry>
      <primitive object={particleMaterial} />
    </points>
  );
}

// Ocean Surface with Fog
function EpicOceanSurface() {
  const meshRef = useRef();
  
  useFrame((state) => {
    if (meshRef.current && meshRef.current.material) {
      meshRef.current.material.uniforms.time.value = state.clock.elapsedTime;
    }
  });
  
  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 15, 0]} receiveShadow>
      <planeGeometry args={[300, 300, 256, 256]} />
      <epicOceanMaterial transparent />
    </mesh>
  );
}

// Caustics Effect with Fog
function CausticsEffect() {
  const causticsRef = useRef();
  
  useFrame((state) => {
    if (causticsRef.current && causticsRef.current.material) {
      causticsRef.current.material.uniforms.time.value = state.clock.elapsedTime * 0.4;
    }
  });
  
  return (
    <mesh ref={causticsRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -8, 0]}>
      <planeGeometry args={[400, 400]} />
      <causticsMaterial transparent blending={THREE.AdditiveBlending} />
    </mesh>
  );
}

// Enhanced Bubbles with distance-based sizing
function EnhancedBubbles() {
  const bubblesRef = useRef();
  const bubbleCount = 150;
  
  const bubbles = useMemo(() => {
    return Array.from({ length: bubbleCount }, () => ({
      position: new THREE.Vector3(
        (Math.random() - 0.5) * 200,
        Math.random() * 60 - 10,
        (Math.random() - 0.5) * 200
      ),
      velocity: new THREE.Vector3(
        (Math.random() - 0.5) * 0.01,
        Math.random() * 0.02 + 0.01,
        (Math.random() - 0.5) * 0.01
      ),
      size: Math.random() * 0.6 + 0.2,
      phase: Math.random() * Math.PI * 2,
      life: Math.random() * 100
    }));
  }, []);
  
  useFrame((state) => {
    if (!bubblesRef.current) return;
    
    const time = state.clock.elapsedTime;
    const dummy = new THREE.Object3D();
    
    bubbles.forEach((bubble, i) => {
      bubble.position.add(bubble.velocity);
      bubble.life += 0.5;
      
      if (bubble.position.y > 50 || bubble.life > 200) {
        bubble.position.set(
          (Math.random() - 0.5) * 200,
          -10,
          (Math.random() - 0.5) * 200
        );
        bubble.life = 0;
      }
      
      dummy.position.copy(bubble.position);
      const sizeFactor = bubble.size * (1 + bubble.position.y * 0.008);
      dummy.scale.setScalar(sizeFactor);
      dummy.rotation.x = time * 0.4 + bubble.phase;
      dummy.rotation.y = time * 0.25 + bubble.phase * 0.6;
      
      dummy.updateMatrix();
      bubblesRef.current.setMatrixAt(i, dummy.matrix);
    });
    
    bubblesRef.current.instanceMatrix.needsUpdate = true;
  });
  
  return (
    <instancedMesh ref={bubblesRef} args={[undefined, undefined, bubbleCount]}>
      <sphereGeometry args={[1, 12, 8]} />
      <meshPhysicalMaterial
        color="#ffffff"
        transparent
        opacity={0.5}
        transmission={0.85}
        thickness={0.08}
        roughness={0.0}
        metalness={0.0}
        clearcoat={1.0}
        clearcoatRoughness={0.0}
        ior={1.33}
        envMapIntensity={3.0}
      />
    </instancedMesh>
  );
}

// Advanced Fish School - maintains original interface
function AdvancedFishSchool() {
  return <FishSchool count={80} />;
}

// Main Ocean Background Component with Enhanced Atmospheric Fog
export default function OceanBackground() {
  return (
    <>
      {/* Deep ocean sky dome */}
      <mesh scale={800}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial 
          color={0x2b5a7a} // Deep ocean blue sky
          side={THREE.BackSide}
          fog={false}
        />
      </mesh>
      
      <EpicOceanSurface />
      <CausticsEffect />
      <UnderwaterParticles />
      <EnhancedBubbles />
      <Suspense fallback={null}>
        <AdvancedFishSchool />
      </Suspense>
      
      {/* DEEP OCEAN LIGHTING */}
      <directionalLight
        position={[100, 150, 100]}
        intensity={1.2}
        color={0xffffff}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={200}
        shadow-camera-left={-100}
        shadow-camera-right={100}
        shadow-camera-top={100}
        shadow-camera-bottom={-100}
      />
      
      {/* Secondary ocean lighting */}
      <directionalLight
        position={[-50, 100, -50]}
        intensity={0.5}
        color={0xb3d9f2}
      />
      
      {/* Deep ocean ambient */}
      <ambientLight intensity={0.4} color={0x4a7ba7} />
      
      {/* Underwater illumination */}
      <pointLight position={[0, 30, 0]} intensity={0.8} color={0x5a8fba} distance={250} />
      <pointLight position={[30, 20, 30]} intensity={0.5} color={0x6ba3d6} distance={150} />
      <pointLight position={[-30, 20, -30]} intensity={0.5} color={0x6ba3d6} distance={150} />
      
      {/* Deep ocean hemisphere lighting */}
      <hemisphereLight
        skyColor={0x4a7ba7} // Deep ocean blue
        groundColor={0x2b5a7a} // Very deep ocean
        intensity={0.6}
      />
      
      {/* ENHANCED ATMOSPHERIC FOG - Creates misty ocean depth */}
      <fog 
        attach="fog" 
        args={[
          0x2b5a7a, // Fog color - matches deep ocean
          40,       // Near distance - fog starts close
          120       // Far distance - complete fog coverage
        ]} 
      />
    </>
  );
}