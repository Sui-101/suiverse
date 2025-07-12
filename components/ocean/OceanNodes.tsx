import { memo, useCallback, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import * as THREE from 'three'
import { useAppStore } from '@/stores/app-store'

interface OceanNodeProps {
  node: {
    id: string
    position: [number, number, number]
    title: string
    difficulty: number
  }
}

export const OceanNodes = memo(({ node }: OceanNodeProps) => {
  const meshRef = useRef<THREE.Mesh>(null)
  const { camera } = useThree()
  const { activeNodeId, setActiveNode } = useAppStore()
  const [hovered, setHovered] = useState(false)
  
  const isActive = activeNodeId === node.id
  
  const [distance, setDistance] = useState(0)
  
  useFrame(() => {
    if (meshRef.current) {
      const dist = camera.position.distanceTo(meshRef.current.position)
      setDistance(dist)
      
      const scale = Math.max(0.5, Math.min(2, 20 / dist))
      meshRef.current.scale.setScalar(scale)
    }
  })
  
  const shouldShowDetails = distance < 30
  const shouldShowText = distance < 20
  
  const handleClick = useCallback(() => {
    setActiveNode(node.id)
  }, [node.id, setActiveNode])
  
  const nodeColor = useMemo(() => {
    if (isActive) return '#00ff88'
    if (hovered) return '#44ddff'
    return `hsl(${200 + node.difficulty * 20}, 70%, 60%)`
  }, [isActive, hovered, node.difficulty])
  
  return (
    <group position={node.position}>
      <mesh
        ref={meshRef}
        onClick={handleClick}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >

        {shouldShowDetails ? (
          <icosahedronGeometry args={[1, 2]} />
        ) : (
          <sphereGeometry args={[1, 8]} />
        )}
        
        <meshStandardMaterial
          color={nodeColor}
          transparent
          opacity={isActive ? 1 : 0.8}
          emissive={nodeColor}
          emissiveIntensity={isActive ? 0.3 : 0.1}
        />
      </mesh>
      
      {shouldShowText && (
        <Text
          position={[0, 1.5, 0]}
          fontSize={0.5}
          color="white"
          anchorX="center"
          anchorY="middle"
        >
          {node.title}
        </Text>
      )}
      

      {isActive && (
        <mesh>
          <ringGeometry args={[1.5, 2, 32]} />
          <meshBasicMaterial 
            color={nodeColor} 
            transparent 
            opacity={0.3}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  )
})

