'use client';

import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Box, Plane } from '@react-three/drei';
import * as THREE from 'three';
import type { TopicNode } from '@/types/graph';

interface NodeInfo3DProps {
  node: TopicNode | null;
  isOpen: boolean;
  position: [number, number, number] | null;
  onClose: () => void;
}

export default function NodeInfo3D({ node, isOpen, position, onClose }: NodeInfo3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  
  useFrame((state) => {
    if (groupRef.current && isOpen) {
      // Gentle floating animation
      groupRef.current.position.y = position![1] + Math.sin(state.clock.elapsedTime * 2) * 0.1;
      
      // Subtle rotation
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.05;
      
      // Always face camera with offset
      const cameraPos = state.camera.position.clone();
      cameraPos.y = groupRef.current.position.y; // Keep horizontal
      groupRef.current.lookAt(cameraPos);
    }
  });

  console.log('NodeInfo3D render:', { node: node?.id, isOpen, position });
  
  if (!node || !position || !isOpen) return null;

  const difficultyColors = {
    1: '#10B981', // green
    2: '#3B82F6', // blue
    3: '#8B5CF6', // purple
    4: '#EF4444', // red
  };

  const color = difficultyColors[node.difficulty as keyof typeof difficultyColors] || '#3B82F6';

  return (
    <group 
      ref={groupRef}
      position={[position[0] + 3.5, position[1], position[2]]}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
        {/* Main card background */}
        <Box
          args={[4.5, 3, 0.3]}
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <meshPhysicalMaterial
            color="#000814"
            roughness={0.1}
            metalness={0.8}
            transmission={0.9}
            thickness={0.5}
            clearcoat={1}
            clearcoatRoughness={0.1}
            opacity={0.9}
            transparent
            side={THREE.DoubleSide}
          />
        </Box>

        {/* Glowing border */}
        <Box
          args={[4.6, 3.1, 0.2]}
          position={[0, 0, -0.05]}
        >
          <meshBasicMaterial
            color={color}
            opacity={hovered ? 0.4 : 0.2}
            transparent
          />
        </Box>

        {/* Title */}
        <Text
          position={[0, 1, 0.2]}
          fontSize={0.3}
          color="white"
          anchorX="center"
          anchorY="middle"
        >
          {node.title}
        </Text>

        {/* Difficulty badge */}
        <group position={[-1.8, 0.5, 0.2]}>
          <Box args={[0.8, 0.3, 0.05]}>
            <meshBasicMaterial color={color} />
          </Box>
          <Text
            position={[0, 0, 0.03]}
            fontSize={0.12}
            color="white"
            anchorX="center"
            anchorY="middle"
          >
            Lv.{node.difficulty}
          </Text>
        </group>

        {/* Description */}
        <Text
          position={[0, 0, 0.2]}
          fontSize={0.14}
          color="#B4B4B4"
          anchorX="center"
          anchorY="middle"
          maxWidth={3.8}
          textAlign="center"
          lineHeight={1.4}
        >
          {node.shortDesc}
        </Text>

        {/* Resources grid */}
        {(node as any).resources && (
          <group position={[0, -0.7, 0.2]}>
            {/* Articles */}
            <group position={[-1.2, 0, 0]}>
              <Box args={[0.6, 0.4, 0.1]}>
                <meshPhysicalMaterial
                  color="#1E3A8A"
                  roughness={0.3}
                  metalness={0.7}
                  clearcoat={0.8}
                />
              </Box>
              <Text
                position={[0, 0.05, 0.06]}
                fontSize={0.16}
                color="white"
                anchorX="center"
              >
                {(node as any).resources.articles}
              </Text>
              <Text
                position={[0, -0.1, 0.06]}
                fontSize={0.08}
                color="#94A3B8"
                anchorX="center"
              >
                Articles
              </Text>
            </group>

            {/* Videos */}
            <group position={[0, 0, 0]}>
              <Box args={[0.6, 0.4, 0.1]}>
                <meshPhysicalMaterial
                  color="#7C3AED"
                  roughness={0.3}
                  metalness={0.7}
                  clearcoat={0.8}
                />
              </Box>
              <Text
                position={[0, 0.05, 0.06]}
                fontSize={0.16}
                color="white"
                anchorX="center"
              >
                {(node as any).resources.videos}
              </Text>
              <Text
                position={[0, -0.1, 0.06]}
                fontSize={0.08}
                color="#94A3B8"
                anchorX="center"
              >
                Videos
              </Text>
            </group>

            {/* Quizzes */}
            <group position={[1.2, 0, 0]}>
              <Box args={[0.6, 0.4, 0.1]}>
                <meshPhysicalMaterial
                  color="#059669"
                  roughness={0.3}
                  metalness={0.7}
                  clearcoat={0.8}
                />
              </Box>
              <Text
                position={[0, 0.05, 0.06]}
                fontSize={0.16}
                color="white"
                anchorX="center"
              >
                {(node as any).resources.quizzes}
              </Text>
              <Text
                position={[0, -0.1, 0.06]}
                fontSize={0.08}
                color="#94A3B8"
                anchorX="center"
              >
                Quizzes
              </Text>
            </group>
          </group>
        )}

        {/* Action button */}
        <group 
          position={[0, -1.2, 0.2]}
          onClick={(e) => {
            e.stopPropagation();
            console.log('Start learning:', node.title);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'auto';
          }}
        >
          <Box args={[1.8, 0.4, 0.1]}>
            <meshPhysicalMaterial
              color={hovered ? '#06B6D4' : '#0891B2'}
              roughness={0.2}
              metalness={0.9}
              clearcoat={1}
              emissive={hovered ? '#06B6D4' : '#0891B2'}
              emissiveIntensity={hovered ? 0.3 : 0.1}
            />
          </Box>
          <Text
            position={[0, 0, 0.06]}
            fontSize={0.14}
            color="white"
            anchorX="center"
            anchorY="middle"
          >
            Start Learning
          </Text>
        </group>

        {/* Close button */}
        <group 
          position={[2, 1.3, 0.2]}
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'auto';
          }}
        >
          <Box args={[0.3, 0.3, 0.05]}>
            <meshBasicMaterial 
              color="#EF4444"
              opacity={0.8}
              transparent
            />
          </Box>
          <Text
            position={[0, 0, 0.03]}
            fontSize={0.2}
            color="white"
            anchorX="center"
            anchorY="middle"
          >
            ×
          </Text>
        </group>

        {/* Decorative elements */}
        <group position={[0, 0, -0.1]}>
          {/* Top left orb */}
          <mesh position={[-2, 1.3, 0]}>
            <sphereGeometry args={[0.15, 32, 32]} />
            <meshPhysicalMaterial
              color={color}
              roughness={0}
              metalness={1}
              clearcoat={1}
              emissive={color}
              emissiveIntensity={0.5}
            />
          </mesh>

          {/* Bottom right orb */}
          <mesh position={[2, -1.3, 0]}>
            <sphereGeometry args={[0.12, 32, 32]} />
            <meshPhysicalMaterial
              color={color}
              roughness={0}
              metalness={1}
              clearcoat={1}
              emissive={color}
              emissiveIntensity={0.5}
            />
          </mesh>
        </group>
      </group>
  );
}