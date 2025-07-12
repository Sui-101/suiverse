import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'

export const usePerformanceMonitor = () => {
  const frameRef = useRef(0)
  const lastTimeRef = useRef(0)
  const fpsRef = useRef(60)
  
  useFrame((state) => {
    frameRef.current++
    const currentTime = state.clock.elapsedTime
    
    if (currentTime - lastTimeRef.current >= 1) {
      fpsRef.current = frameRef.current
      frameRef.current = 0
      lastTimeRef.current = currentTime
      
      if (fpsRef.current < 30) {
        console.warn('Performance degradation detected:', fpsRef.current, 'fps')
        useAppStore.getState().setPerformanceMode('medium')
      }
    }
  })
  
  useEffect(() => {
    const checkMemory = () => {
      if (performance.memory) {
        const memUsage = performance.memory.usedJSHeapSize / 1024 / 1024
        if (memUsage > 200) { // if over 200MB
          console.warn('High memory usage:', memUsage, 'MB')
        }
      }
    }
    
    const interval = setInterval(checkMemory, 5000)
    return () => clearInterval(interval)
  }, [])
  
  return {
    fps: fpsRef.current,
    frameCount: frameRef.current
  }
}