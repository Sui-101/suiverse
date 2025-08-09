'use client';

import meta from '@/generated_fish_meta.json';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { useLoader, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

const COUNT = 220;
const CAMERA_POS = new THREE.Vector3(0, 0, 0);
const MIN_CAM_DIST = 48;
const AXIS_X = new THREE.Vector3(1, 0, 0);
const AXIS_Y = new THREE.Vector3(0, 1, 0);

type SpeciesInfo = {
  mesh: THREE.Mesh | THREE.SkinnedMesh;
  scale: number;
  radius: number;
  alignQuat: THREE.Quaternion;
};

type Fish = {
  pos: THREE.Vector3;
  dir: THREE.Vector3;
  speed: number;
  typeIdx: number;
  scale: number;
  targetDir: THREE.Vector3;
  turnTimer: number;
};

// Helper functions
function getMesh(root: any) {
  let m: any;
  root.scene.traverse((o: any) => {
    if ((o.isMesh || o.isSkinnedMesh) && !m) m = o;
  });
  return m as THREE.Mesh | THREE.SkinnedMesh;
}

function computeAlignQuat(mesh: THREE.Mesh | THREE.SkinnedMesh) {
  mesh.geometry.computeBoundingBox();
  const bb = mesh.geometry.boundingBox!;
  const size = bb.max.clone().sub(bb.min);

  // Find longest axis
  let longest: 'x' | 'y' | 'z' = 'x';
  if (size.y > size.x && size.y > size.z) longest = 'y';
  if (size.z > size.x && size.z > size.y) longest = 'z';

  // Align longest axis to Z
  const from = new THREE.Vector3(
    longest === 'x' ? 1 : 0,
    longest === 'y' ? 1 : 0,
    longest === 'z' ? 1 : 0
  );
  const to = new THREE.Vector3(0, 0, 1);
  const q = new THREE.Quaternion().setFromUnitVectors(from, to);

  // Ensure 'up' remains positive Y
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
  if (up.y < 0) {
    q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI));
  }
  return q;
}

function randomHorizontalDir(maxPitch = Math.PI / 6) {
  const yaw = Math.random() * Math.PI * 2;
  const pitch = (Math.random() - 0.5) * 2 * maxPitch;
  return new THREE.Vector3(
    Math.cos(pitch) * Math.sin(yaw),
    Math.sin(pitch),
    Math.cos(pitch) * Math.cos(yaw)
  ).normalize();
}

// Generate random position (avoids infinite loop)
function randomPos(r: number) {
  const minRadius = MIN_CAM_DIST + 6;
  const radius = Math.max(r, minRadius);
  const randomRadius = Math.cbrt(Math.random()) * radius;
  return new THREE.Vector3().randomDirection().multiplyScalar(randomRadius);
}

export default function FishSchool() {
  const speciesMeta = meta as { url: string; scale: number; radius: number }[];
  const gltfs = useLoader(GLTFLoader, speciesMeta.map(m => m.url));
  const meshes = useMemo(() => gltfs.map(getMesh), [gltfs]);

  const ready = meshes.every(m => !!m) && meshes.length === speciesMeta.length;
  const species: SpeciesInfo[] = useMemo(() => {
    if (!ready) return [];
    return meshes.map((mesh, i) => {
      mesh.geometry.computeBoundingBox();
      const bb = mesh.geometry.boundingBox!;
      const size = bb.max.clone().sub(bb.min).length();
      const auto = 10 / size;
      return {
        mesh,
        scale: speciesMeta[i].scale * auto,
        radius: speciesMeta[i].radius,
        alignQuat: computeAlignQuat(mesh),
      };
    });
  }, [meshes, ready]);

  // Initialize hooks before conditional return
  const fishes = useMemo<Fish[]>(
    () => {
      if (!ready || species.length === 0) return [];
      return Array.from({ length: COUNT }, (_, i) => {
        const t = i % species.length;
        const info = species[t];
        const dir = randomHorizontalDir();
        return {
          pos: randomPos(info.radius),
          dir,
          speed: 3 + Math.random() * 2,
          typeIdx: t,
          scale: info.scale * (0.85 + Math.random() * 0.3),
          targetDir: dir.clone(),
          turnTimer: Math.random() * 1.5,
        };
      });
    },
    [species, ready]
  );

  const idxBySpecies = useMemo(
    () => species.map((_, s) => fishes.map((f, i) => (f.typeIdx === s ? i : -1)).filter(i => i !== -1)),
    [fishes, species]
  );

  const instRefs = useRef<(THREE.InstancedMesh | null)[]>([]);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((_, dt) => {
    if (!ready || species.length === 0) return;
    species.forEach((sp, sIdx) => {
      const inst = instRefs.current[sIdx];
      if (!inst) return;
      idxBySpecies[sIdx].forEach((fi, localIdx) => {
        const f = fishes[fi];
        f.turnTimer -= dt;
        if (f.turnTimer <= 0) {
          const yaw = (Math.random() - 0.5) * 0.3;
          const pitch = (Math.random() - 0.5) * 0.2;
          f.targetDir = f.dir
            .clone()
            .applyAxisAngle(AXIS_Y, yaw)
            .applyAxisAngle(AXIS_X, pitch)
            .normalize();
          f.turnTimer = 0.6 + Math.random() * 1.2;
        }
        f.dir.lerp(f.targetDir, dt * 0.8).normalize();
        f.pos.addScaledVector(f.dir, f.speed * dt);

        // Handle camera collision
        if (f.pos.length() < MIN_CAM_DIST) {
          const n = f.pos.clone().normalize();
          f.dir.reflect(n);
          f.targetDir.copy(f.dir);
          f.pos.copy(n.multiplyScalar(MIN_CAM_DIST + 6));
        }
        // Handle boundary reflection
        const maxR = sp.radius * 1.12;
        if (f.pos.length() > maxR) {
          const n = f.pos.clone().normalize();
          f.dir.reflect(n);
          f.targetDir.copy(f.dir);
          f.pos.copy(n.multiplyScalar(maxR - 2));
        }

        dummy.position.copy(f.pos);
        dummy.up.set(0, 1, 0);
        dummy.lookAt(f.pos.clone().add(f.dir));
        dummy.quaternion.multiply(sp.alignQuat);
        dummy.scale.setScalar(f.scale);
        dummy.updateMatrix();
        inst.setMatrixAt(localIdx, dummy.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
    });
  });

  // Conditional return after all hooks
  if (!ready || species.length === 0) return null;

  return (
    <>
      {species.map((sp, i) => (
        <instancedMesh
          key={i}
          ref={el => (instRefs.current[i] = el)}
          args={[sp.mesh.geometry, sp.mesh.material, idxBySpecies[i].length]}
          frustumCulled={false}
          castShadow
          receiveShadow
        />
      ))}
    </>
  );
}