'use client';

import {
  Caustics,
  Environment,
  Lightformer,
  Sparkles,
  shaderMaterial,
  useTexture,
} from '@react-three/drei';
import { extend, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';

// Drei does not ship type definitions for `Caustics`
const CausticsAny: any = Caustics;
import * as THREE from 'three';
import Bubbles from './ocean/Bubbles';           // pre-built bubble component
import FishSchool from './ocean/FishSchool';  // uncomment if needed

/*─────────────────────────────────────────────────────────────
  1. Custom Gradient material (shallow sky → gradually deeper ocean)
─────────────────────────────────────────────────────────────*/
const GradientMat = shaderMaterial(
  {
    colorTop:    new THREE.Color('#bdeeff'), // bright sky color
    colorBottom: new THREE.Color('#0080c8'), // slightly deeper water color
    time: 0,
  },
  /* vertex shader */
  `
    varying vec3 vPos;
    void main() {
      vPos = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  /* fragment shader */
  `
   /* ─── OceanBackground.tsx — updated fragment shader ─── */
uniform vec3  colorTop;
uniform vec3  colorBottom;
uniform float time;
varying vec3  vPos;

// Simple wave noise
float noise(vec3 p) {
  return sin(p.x*4.0 + p.y*2.0 + p.z*3.0 + time*0.5)*0.03;
}

void main() {
  // vPos.y : -1(bottom) ~ +1(top)
  float h = clamp((vPos.y + 1.0) * 0.5, 0.0, 1.0);      // 0 -> bottom, 1 -> surface
  float n  = noise(vPos);
  vec3 col = mix(colorBottom, colorTop, h + n);

  /* ▲ Brightness adjustment --------------------------------------
     *   Subtle glow toward the surface
     *   Scale 0.6 ~ 1.0 then add extra light
  ------------------------------------------------------------*/
  float bright = 0.6 + 0.4 * h;          // base brightness factor
  col *= bright;                         // brighten the color itself
  col += vec3(0.15) * h * h;             // subtle glow proportional to height²

  gl_FragColor = vec4(col, 1.0);
}
  `,
);
extend({ GradientMat });              // use <gradientMat /> in JSX

/*─────────────────────────────────────────────────────────────
  2. Main component
─────────────────────────────────────────────────────────────*/
export default function OceanBackground() {
  /* Load textures */
  const [normal, fade] = useTexture([
    '/textures/waternormals.jpg',
    '/textures/fade.png',
  ]);
  normal.wrapS = normal.wrapT = THREE.RepeatWrapping;
  normal.repeat.set(8, 8);
  fade.wrapS = fade.wrapT = THREE.ClampToEdgeWrapping;

  /* Geometry (memoized) */
  const domeGeo    = useMemo(() => new THREE.SphereGeometry(1, 64, 64), []);
  const surfaceGeo = useMemo(() => new THREE.CircleGeometry(240, 128), []);

  /* Gradient animation */
  const gradMatRef = useRef<THREE.ShaderMaterial>(null!);
  useFrame(({ clock }) => {
    gradMatRef.current.uniforms.time.value = clock.elapsedTime;
  });

  /* Water surface animation */
  const waterRef = useRef<THREE.Mesh>(null!);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const mat = waterRef.current.material as THREE.MeshPhysicalMaterial;
    mat.displacementScale = 0.12 + Math.sin(t * 0.4) * 0.03;
    mat.normalMap!.offset.set(t * 0.006, t * 0.008);
  });

  return (
    <>
      {/* Two-tone gradient dome (inner side) */}
      <mesh geometry={domeGeo} scale={700}>
        {/* attach="material" is required */}
        {/* @ts-ignore – custom material JSX tag */}
        <gradientMat ref={gradMatRef} attach="material" side={THREE.BackSide} />
      </mesh>

      {/* Bright sky-colored fog for depth */}
      <fogExp2 attach="fog" args={['#9fd8f5', 0.006]} />

      {/* Global environment (HDR) – background=true so HDR sky is the actual background */}
      <Environment
        files="/hdr/clear_shallow_sea_2k.hdr"
        background
        blur={0.4}
      >
        {/* Surface glare */}
        <Lightformer
          form="circle"
          intensity={4.0}
          scale={60}
          position={[0, 100, -80]}
          color="#ffffff"
        />
      </Environment>

      {/* Base lighting */}
      <ambientLight intensity={0.7} color="#dff6ff" />
      <directionalLight
        position={[80, 200, 70]}
        intensity={1.2}
        color="#b9eaff"
        castShadow
      />

      {/* Caustics + shallow surface */}
      <CausticsAny
        color="#e5fbff"
        focus={[0, 0, 0]}
        lightSource={[0, 60, 0]}
        ior={1.333}
        intensity={0.18}
        causticsOnly
        worldRadius={160}
        resolution={1024}
      >
        <mesh
          ref={waterRef}
          geometry={surfaceGeo}
          position={[0, 26, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <meshPhysicalMaterial
            color="#b9eaff"
            roughness={0.18}
            transmission={0.98}
            thickness={1.1}
            transparent
            opacity={0.22}
            metalness={0.04}
            normalMap={normal}
            displacementMap={normal}
            normalScale={new THREE.Vector2(0.14, 0.14)}
            alphaMap={fade}
            side={THREE.DoubleSide}
          />
        </mesh>
      </CausticsAny>

      {/* Floating particles + bubbles */}
      <Sparkles
        count={400}
        size={1.2}
        scale={280}
        color="#ffffff"
        opacity={0.09}
        speed={0.18}
      />
      <Bubbles />
      <FishSchool />
    </>
  );
}
