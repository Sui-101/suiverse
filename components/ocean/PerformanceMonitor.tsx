// This is a complete integration guide and additional performance optimization component

// components/ocean/PerformanceMonitor.tsx - Enhanced Performance Monitor
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { useAppStore } from '@/stores/app-store'

export const OceanPerformanceMonitor = () => {
  const frameRef = useRef(0)
  const lastTimeRef = useRef(0)
  const fpsHistoryRef = useRef<number[]>([])
  const { setPerformanceMode } = useAppStore()

  useFrame((state) => {
    frameRef.current++
    const currentTime = state.clock.elapsedTime

    if (currentTime - lastTimeRef.current >= 1) {
      const currentFps = frameRef.current
      frameRef.current = 0
      lastTimeRef.current = currentTime

      // Keep FPS history for better performance detection
      fpsHistoryRef.current.push(currentFps)
      if (fpsHistoryRef.current.length > 5) {
        fpsHistoryRef.current.shift()
      }

      // Calculate average FPS over last 5 seconds
      const avgFps = fpsHistoryRef.current.reduce((a, b) => a + b, 0) / fpsHistoryRef.current.length

      // Dynamic performance adjustment
      if (avgFps < 25) {
        console.warn('Performance degradation detected:', avgFps, 'fps - switching to low performance mode')
        setPerformanceMode('low')
      } else if (avgFps < 35) {
        console.warn('Moderate performance issues:', avgFps, 'fps - switching to medium performance mode')
        setPerformanceMode('medium')
      } else if (avgFps > 55 && fpsHistoryRef.current.length >= 3) {
        // Only switch to high performance if consistently good FPS
        setPerformanceMode('high')
      }
    }
  })

  return null
}