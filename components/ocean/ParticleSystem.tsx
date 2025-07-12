import { useRef, useMemo, memo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useAppStore } from '@/stores/app-store'

interface ParticleSystemProps {
  count: number
}

export const ParticleSystem = memo(({ count }: ParticleSystemProps) => {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const { performanceMode } = useAppStore()
  
  const particleData = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const velocities = new Float32Array(count * 3)
    
    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      
      positions[i3] = (Math.random() - 0.5) * 100
      positions[i3 + 1] = (Math.random() - 0.5) * 100  
      positions[i3 + 2] = (Math.random() - 0.5) * 100
      
      velocities[i3] = (Math.random() - 0.5) * 0.02
      velocities[i3 + 1] = (Math.random() - 0.5) * 0.02
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.02
    }
    
    return { positions, velocities }
  }, [count])
  

  const [geometry, material] = useMemo(() => {
    const geo = new THREE.SphereGeometry(0.05, 8, 8)
    const mat = new THREE.MeshBasicMaterial({
      color: 0x4dd0e1,
      transparent: true,
      opacity: 0.6,
    })
    return [geo, mat]
  }, [])
  
  
  useFrame((state, delta) => {
    if (!meshRef.current) return
    
    const mesh = meshRef.current
    const matrix = new THREE.Matrix4()
    
    const updateRate = performanceMode === 'high' ? 1 : performanceMode === 'medium' ? 0.5 : 0.2
    
    if (Math.random() > updateRate) return
    
    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      
      particleData.positions[i3] += particleData.velocities[i3]
      particleData.positions[i3 + 1] += particleData.velocities[i3 + 1]
      particleData.positions[i3 + 2] += particleData.velocities[i3 + 2]
      
      if (Math.abs(particleData.positions[i3]) > 50) {
        particleData.velocities[i3] *= -1
      }
      
      matrix.setPosition(
        particleData.positions[i3],
        particleData.positions[i3 + 1], 
        particleData.positions[i3 + 2]
      )
      
      mesh.setMatrixAt(i, matrix)
    }
    
    mesh.instanceMatrix.needsUpdate = true
  })
  
  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, count]}
      frustumCulled={true} 
    />
  )
})
