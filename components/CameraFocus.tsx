'use client';

import { useThree, useFrame } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

type Props = {
  target: [number, number, number] | null
  onArrived?: () => void
  distance?: number
  speed?: number
  randomize?: boolean
}

type Offset = { azimuth: number; elevation: number; distDelta: number }

// Random offset generation with constrained elevation
function getRandomSphericalOffset(baseDistance: number): Offset {
  // azimuth: ±π/4 (horizontal variability)
  const azimuth = (Math.random() - 0.5) * (Math.PI / 4)
  // elevation: ±π/16 (limit vertical tilt to ~11°)
  const elevation = (Math.random() - 0.5) * (Math.PI / 8)
  // distance delta: ±10%
  const distDelta = (Math.random() - 0.5) * (baseDistance * 0.1)
  return { azimuth, elevation, distDelta }
}

export function CameraFocus({
  target,
  onArrived,
  distance = 20,
  speed = 0.01,
  randomize = true,
}: Props) {
  const { camera, controls } = useThree() as {
    camera: THREE.Camera
    controls?: any
  }

  const lastTargetRef = useRef<[number, number, number] | null>(null)
  const offsetRef = useRef<Offset>({ azimuth: 0, elevation: 0, distDelta: 0 })
  const arrivedRef = useRef(false)
  const [autoMoveEnabled, setAutoMoveEnabled] = useState(false)

  useEffect(() => {
    if (target) {
      lastTargetRef.current = target
      offsetRef.current = randomize
        ? getRandomSphericalOffset(distance)
        : { azimuth: 0, elevation: 0, distDelta: 0 }
      arrivedRef.current = false
      setAutoMoveEnabled(true)
    }
  }, [target, randomize, distance])

  useEffect(() => {
    if (!controls) return
    const disableAutoMove = () => setAutoMoveEnabled(false)
    controls.addEventListener('start', disableAutoMove)
    return () => controls.removeEventListener('start', disableAutoMove)
  }, [controls])

  useFrame(() => {
    if (!autoMoveEnabled) return
    const currentTarget = lastTargetRef.current
    if (!currentTarget) return

    const { azimuth, elevation, distDelta } = offsetRef.current
    const r = distance + distDelta
    // Spherical to Cartesian conversion
    const x = currentTarget[0] + r * Math.cos(elevation) * Math.cos(azimuth)
    const y = currentTarget[1] + r * Math.sin(elevation)
    const z = currentTarget[2] + r * Math.cos(elevation) * Math.sin(azimuth)
    const cameraGoal = new THREE.Vector3(x, y, z)
    const base = new THREE.Vector3(...currentTarget)

    // Snap to target when within threshold
    if (camera.position.distanceTo(cameraGoal) < 0.1 && !arrivedRef.current) {
      camera.position.copy(cameraGoal)
      if (controls?.target) controls.target.copy(base)
      controls?.update?.()
      arrivedRef.current = true
      onArrived?.()
      return
    }
    if (arrivedRef.current) return

    // Smooth interpolation towards target
    camera.position.lerp(cameraGoal, speed)
    if (controls?.target) controls.target.lerp(base, speed)
    controls?.update?.()
  })

  return null
}
