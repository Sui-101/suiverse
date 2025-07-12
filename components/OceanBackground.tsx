import React, { useRef, useMemo, Suspense } from 'react';
import { useFrame, extend } from '@react-three/fiber';
import { shaderMaterial } from '@react-three/drei';
import * as THREE from 'three';
import FishSchool from './ocean/FishSchool';

// Realistic Deep Ocean Shader Material - True ocean colors
const EpicOceanMaterial = shaderMaterial(
  // Uniforms - Deep ocean colors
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
    transparency: 0.85, // More opaque for depth
    normalScale: 1.0,
    reflection: 0.3, // Natural reflection
    refraction: 0.25,
    foamIntensity: 0.6,
    causticsStrength: 0.4,
    brightness: 0.9, // Darker for realistic ocean
    ambient: 0.2, // Lower ambient for depth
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
      
      i = mod(i, 289.0);
      vec4 p = permute(permute(permute(
                 i.z + vec4(0.0, i1.z, i2.z, 1.0))
               + i.y + vec4(0.0, i1.y, i2.y, 1.0))
               + i.x + vec4(0.0, i1.x, i2.x, 1.0));
      
      float n_ = 0.142857142857;
      vec3 ns = n_ * D.wyz - D.xzx;
      
      vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
      
      vec4 x_ = floor(j * ns.z);
      vec4 y_ = floor(j - 7.0 * x_);
      
      vec4 x = x_ *ns.x + ns.yyyy;
      vec4 y = y_ *ns.x + ns.yyyy;
      vec4 h = 1.0 - abs(x) - abs(y);
      
      vec4 b0 = vec4(x.xy, y.xy);
      vec4 b1 = vec4(x.zw, y.zw);
      
      vec4 s0 = floor(b0)*2.0 + 1.0;
      vec4 s1 = floor(b1)*2.0 + 1.0;
      vec4 sh = -step(h, vec4(0.0));
      
      vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
      vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
      
      vec3 p0 = vec3(a0.xy, h.x);
      vec3 p1 = vec3(a0.zw, h.y);
      vec3 p2 = vec3(a1.xy, h.z);
      vec3 p3 = vec3(a1.zw, h.w);
      
      vec4 norm = inversesqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
      p0 *= norm.x;
      p1 *= norm.y;
      p2 *= norm.z;
      p3 *= norm.w;
      
      vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
      m = m * m;
      return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
    }
    
    vec3 gerstnerWave(vec4 wave, vec3 p) {
      float steepness = wave.z;
      float wavelength = wave.w;
      float k = 2.0 * 3.14159 / wavelength;
      float c = sqrt(9.8 / k);
      vec2 d = normalize(wave.xy);
      float f = k * (dot(d, p.xz) - c * time * waveSpeed);
      float a = steepness / k;
      
      return vec3(
        d.x * (a * cos(f)),
        a * sin(f),
        d.y * (a * cos(f))
      );
    }
    
    void main() {
      vUv = uv;
      
      vec3 pos = position;
      vec3 p = vec3(pos.x * distortionScale * 0.01, 0.0, pos.z * distortionScale * 0.01);
      
      // Gentler waves
      pos += gerstnerWave(vec4(1.0, 1.0, 0.25, 35.0), p) * waveHeight;
      pos += gerstnerWave(vec4(1.0, 0.6, 0.2, 25.0), p) * waveHeight * 0.7;
      pos += gerstnerWave(vec4(1.0, 1.3, 0.15, 18.0), p) * waveHeight * 0.5;
      
      float noiseValue = snoise(vec3(pos.x * 0.04, time * 0.2, pos.z * 0.04));
      pos.y += noiseValue * 0.3;
      
      vec3 normal = normalize(cross(
        dFdx(pos),
        dFdy(pos)
      ));
      vNormal = normal;
      
      vElevation = pos.y;
      
      vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
      vWorldPosition = worldPosition.xyz;
      
      vec4 viewPosition = modelViewMatrix * vec4(pos, 1.0);
      vViewPosition = viewPosition.xyz;
      vEyeVector = normalize(vWorldPosition - cameraPosition);
      
      gl_Position = projectionMatrix * viewPosition;
    }
  `,
  // Fragment Shader - Ultra bright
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
    
    varying vec2 vUv;
    varying vec3 vWorldPosition;
    varying vec3 vViewPosition;
    varying vec3 vNormal;
    varying float vElevation;
    varying vec3 vEyeVector;
    
    float fresnel(vec3 eyeVector, vec3 worldNormal, float power) {
      return pow(1.0 + dot(eyeVector, worldNormal), power);
    }
    
    float foam(vec2 uv, float time, float intensity) {
      vec2 foamUv = uv * 10.0 + time * 0.6;
      float foam1 = sin(foamUv.x * 2.0) * sin(foamUv.y * 2.0);
      foam1 += sin(foamUv.x * 4.0 + time * 1.5) * sin(foamUv.y * 4.0 + time * 1.2) * 0.5;
      foam1 += sin(foamUv.x * 6.0 - time * 2.0) * sin(foamUv.y * 6.0 - time * 1.8) * 0.25;
      return clamp(foam1 * intensity, 0.0, 1.0);
    }
    
    float caustics(vec2 uv, float time) {
      vec2 causticsUv = uv * 5.0;
      float c1 = sin(causticsUv.x + time * 1.8) * sin(causticsUv.y + time * 1.6);
      float c2 = sin(causticsUv.x * 1.2 - time * 1.3) * sin(causticsUv.y * 1.4 - time * 1.9);
      float c3 = sin(causticsUv.x * 0.8 + time * 2.5) * sin(causticsUv.y * 1.1 + time * 2.3);
      return (c1 + c2 + c3) * 0.33;
    }
    
    void main() {
      vec3 normal = normalize(vNormal);
      vec3 eyeVector = normalize(vEyeVector);
      vec3 lightDirection = normalize(sunDirection);
      
      // Deep ocean depth-based color mixing
      float depth = clamp(-vWorldPosition.y / 50.0, 0.0, 1.0); // Deeper range
      vec3 baseColor = mix(color, deepColor, depth); // Full depth darkening
      
      // Add subtle ambient for realism
      baseColor = mix(baseColor, vec3(0.4, 0.55, 0.75), ambient * 0.15);
      
      // Fresnel effect
      float fresnelValue = fresnel(eyeVector, normal, 1.8);
      
      // Realistic ocean lighting
      float diffuse = max(dot(normal, lightDirection), 0.0);
      diffuse = 0.3 + diffuse * 0.7; // Lower minimum for depth
      
      // Ocean specular highlights
      vec3 reflectionDir = reflect(-lightDirection, normal);
      float specular = pow(max(dot(reflectionDir, -eyeVector), 0.0), 48.0);
      
      // Subtle subsurface scattering
      float backLight = max(0.0, dot(-lightDirection, normal));
      float subsurface = pow(backLight, 3.0) * 0.4;
      
      // Bright foam
      float foamMask = smoothstep(0.15, 0.8, vElevation) * foamIntensity;
      float foamPattern = foam(vUv, time, foamMask);
      
      // Very bright caustics
      float causticsPattern = caustics(vUv, time) * causticsStrength;
      
      // Deep ocean lighting combination
      vec3 lighting = baseColor * (diffuse + subsurface) + 
                     vec3(1.0) * specular * 0.4 + 
                     vec3(causticsPattern) * vec3(0.3, 0.6, 0.9);
      
      // Apply realistic brightness
      lighting *= brightness;
      
      // Apply foam
      lighting = mix(lighting, foamColor, foamPattern);
      
      // Deep ocean color - maintain ocean depth
      lighting = max(lighting, vec3(0.05, 0.2, 0.4)); // Deep ocean minimum
      
      // Less transparency for more visibility
      float alpha = mix(transparency, 0.95, fresnelValue * 0.1);
      
      gl_FragColor = vec4(lighting, alpha);
    }
  `
);

// Deep Ocean Caustics Material
const CausticsMaterial = shaderMaterial(
  {
    time: 0,
    intensity: 0.6, // Subtle intensity for depth
    speed: 0.5,
    scale: 7.0,
    color: new THREE.Color(0.3, 0.6, 0.9) // Deep ocean caustics color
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
    uniform float speed;
    uniform float scale;
    uniform vec3 color;
    varying vec2 vUv;
    
    void main() {
      vec2 uv = vUv * scale;
      
      float c1 = sin(uv.x + time * speed * 2.0) * sin(uv.y + time * speed * 1.8);
      float c2 = sin(uv.x * 1.3 - time * speed * 1.5) * sin(uv.y * 1.7 - time * speed * 2.2);
      float c3 = sin(uv.x * 0.7 + time * speed * 3.0) * sin(uv.y * 0.9 + time * speed * 2.8);
      
      float caustics = (c1 + c2 + c3) * 0.33 * intensity;
      caustics = max(caustics, 0.0);
      
      gl_FragColor = vec4(color * caustics, caustics * 0.8);
    }
  `
);

extend({ EpicOceanMaterial, CausticsMaterial });

// Deep Ocean Underwater Particles
function UnderwaterParticles() {
  const particlesRef = useRef<THREE.Points>(null!);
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
      
      sizes[i] = Math.random() * 0.6 + 0.2; // Smaller particles for depth
      phases[i] = Math.random() * Math.PI * 2;
    }
    
    return { positions, velocities, sizes, phases };
  }, []);
  
  const particleMaterial = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {
      time: { value: 0 },
      color: { value: new THREE.Color(0.4, 0.7, 1.0) } // Deeper particle color
    },
    vertexShader: `
      uniform float time;
      attribute float size;
      attribute float phase;
      varying float vOpacity;
      
      void main() {
        vOpacity = sin(time + phase) * 0.2 + 0.6; // Lower opacity for depth
        
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = size * (300.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 color;
      varying float vOpacity;
      
      void main() {
        float dist = length(gl_PointCoord - vec2(0.5));
        if (dist > 0.5) discard;
        
        float alpha = (1.0 - dist * 2.0) * vOpacity * 0.5; // Lower alpha
        gl_FragColor = vec4(color, alpha);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
  }), []);
  
  useFrame((state) => {
    if (!particlesRef.current) return;
    
    particleMaterial.uniforms.time.value = state.clock.elapsedTime;
    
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

// Ultra Bright Ocean Surface
function EpicOceanSurface() {
  const meshRef = useRef<THREE.Mesh>(null!);
  
  useFrame((state) => {
    if (meshRef.current && meshRef.current.material) {
      (meshRef.current.material as any).uniforms.time.value = state.clock.elapsedTime;
    }
  });
  
  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 15, 0]} receiveShadow>
      <planeGeometry args={[300, 300, 256, 256]} />
      {/* @ts-ignore */}
      <epicOceanMaterial transparent />
    </mesh>
  );
}

// Ultra Bright Caustics Effect
function CausticsEffect() {
  const causticsRef = useRef<THREE.Mesh>(null!);
  
  useFrame((state) => {
    if (causticsRef.current && causticsRef.current.material) {
      (causticsRef.current.material as any).uniforms.time.value = state.clock.elapsedTime * 0.4;
    }
  });
  
  return (
    <mesh ref={causticsRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -8, 0]}>
      <planeGeometry args={[400, 400]} />
      {/* @ts-ignore */}
      <causticsMaterial transparent blending={THREE.AdditiveBlending} />
    </mesh>
  );
}

// Ultra Bright Bubbles
function EnhancedBubbles() {
  const bubblesRef = useRef<THREE.InstancedMesh>(null!);
  const bubbleCount = 250;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  const bubbles = useMemo(() => {
    return Array.from({ length: bubbleCount }, () => ({
      position: new THREE.Vector3(
        (Math.random() - 0.5) * 150,
        -35 + Math.random() * 10,
        (Math.random() - 0.5) * 150
      ),
      velocity: new THREE.Vector3(
        (Math.random() - 0.5) * 0.012,
        0.025 + Math.random() * 0.035,
        (Math.random() - 0.5) * 0.012
      ),
      size: 0.15 + Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
      life: 0,
      maxLife: 10 + Math.random() * 15
    }));
  }, []);
  
  useFrame((state) => {
    if (!bubblesRef.current) return;
    
    const time = state.clock.elapsedTime;
    
    bubbles.forEach((bubble, i) => {
      bubble.life += 0.016;
      
      bubble.velocity.y += 0.0012;
      bubble.velocity.x += Math.sin(time * 1.5 + bubble.phase) * 0.0008;
      bubble.velocity.z += Math.cos(time * 1.2 + bubble.phase) * 0.0008;
      bubble.velocity.multiplyScalar(0.997);
      
      bubble.position.add(bubble.velocity);
      
      if (bubble.position.y > 25 || bubble.life > bubble.maxLife) {
        bubble.position.set(
          (Math.random() - 0.5) * 150,
          -35 + Math.random() * 10,
          (Math.random() - 0.5) * 150
        );
        bubble.velocity.set(
          (Math.random() - 0.5) * 0.012,
          0.025 + Math.random() * 0.035,
          (Math.random() - 0.5) * 0.012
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
        opacity={0.5} // More visible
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

// Main Ocean Background Component - DEEP OCEAN COLORS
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
      
      {/* REALISTIC DEEP OCEAN LIGHTING */}
      <directionalLight
        position={[100, 150, 100]}
        intensity={1.2} // Reduced for ocean depth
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
        color={0xb3d9f2} // Ocean blue light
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
      
      {/* Deep ocean fog */}
      <fog attach="fog" args={[0x2b5a7a, 40, 250]} />
    </>
  );
}