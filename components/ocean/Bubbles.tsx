import { Instances, Instance } from '@react-three/drei';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/* ----- Parameters ----- */
const COUNT = 300;          // number of bubbles
const RADIUS = 300;         // distribution radius (XYZ all directions)
const MIN_Y = -180;         // minimum depth
const MAX_Y = 120;          // near the water surface
const Y_RANGE = MAX_Y - MIN_Y;

type Bubble = {
  center: THREE.Vector3;    // horizontal center and initial y
  swirlPhase: number;       // oscillation phase
  swirlRadius: number;      // oscillation radius
  riseSpeed: number;        // rising speed
  size: number;             // scale
};

export default function Bubbles() {
  /* Create bubbles uniformly distributed inside a 3‑D sphere */
  const bubbles: Bubble[] = useMemo(() => {
    const list: Bubble[] = [];
    for (let i = 0; i < COUNT; i++) {
      // uniform sampling inside the sphere
      const v = new THREE.Vector3().randomDirection().multiplyScalar(
        Math.cbrt(Math.random()) * RADIUS,
      );
      v.y = MIN_Y + Math.random() * Y_RANGE; // reset depth

      list.push({
        center: v,
        swirlPhase: Math.random() * Math.PI * 2,
        swirlRadius: 1 + Math.random() * 2,   // 1 ~ 3 unit
        riseSpeed: 1.5 + Math.random() * 2.5, // 1.5 ~ 4 unit/s
        size: 0.2 + Math.random() * 1.0,
      });
    }
    return list;
  }, []);

  const ref = useRef<THREE.Group>(null);

  /* Update position – rising with swirl */
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    ref.current!.children.forEach((o, i) => {
      const b = bubbles[i];

      /* horizontal swirl */
      const x = b.center.x + Math.sin(t * 0.7 + b.swirlPhase) * b.swirlRadius;
      const z = b.center.z + Math.cos(t * 0.7 + b.swirlPhase) * b.swirlRadius;

      /* reset y near MIN_Y once it exceeds the range */
      const y = ((t * b.riseSpeed + b.center.y - MIN_Y) % Y_RANGE) + MIN_Y;

      o.position.set(x, y, z);
    });
  });

  return (
    <Instances
      ref={ref}
      limit={COUNT}
      range={COUNT}
      frustumCulled={true}   /* prevent culling while the camera moves */
    >
      <sphereGeometry args={[1, 10, 10]} />
      <meshPhysicalMaterial
        transparent
        transmission={1}
        roughness={0}
        thickness={0.25}
      />
      {bubbles.map((b, i) => (
        <Instance key={i} scale={b.size} />
      ))}
    </Instances>
  );
}
