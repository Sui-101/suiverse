import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { useAppStore } from '@/stores/app-store'

export const OceanPerformanceMonitor = () => {
  const frameRef = useRef(0)
  const lastTimeRef = useRef(0)
  const { setPerformanceMode } = useAppStore()

  useFrame((state) => {
    frameRef.current++
    const currentTime = state.clock.elapsedTime

    if (currentTime - lastTimeRef.current >= 1) {
      const currentFps = frameRef.current
      frameRef.current = 0
      lastTimeRef.current = currentTime

      if (currentFps < 30) {
        console.warn('3D Performance degradation detected:', currentFps, 'fps')
        setPerformanceMode('medium')
      } else if (currentFps < 20) {
        setPerformanceMode('low')
      }
    }
  })

  return null
}
