import { useEffect, useRef, useState } from 'react'

export const usePerformanceMonitor = () => {
  const [fps, setFps] = useState(60)
  const [frameCount, setFrameCount] = useState(0)
  const lastTimeRef = useRef(performance.now())
  const frameCountRef = useRef(0)

  useEffect(() => {
    let animationId: number

    const measureFPS = () => {
      frameCountRef.current++
      const currentTime = performance.now()
      
      if (currentTime - lastTimeRef.current >= 1000) {
        setFps(frameCountRef.current)
        setFrameCount(frameCountRef.current)
        frameCountRef.current = 0
        lastTimeRef.current = currentTime


        if (frameCountRef.current < 30) {
          console.warn('Performance degradation detected:', frameCountRef.current, 'fps')
          // TODO : automated performance mitigation
        }
      }

      animationId = requestAnimationFrame(measureFPS)
    }

    animationId = requestAnimationFrame(measureFPS)

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId)
      }
    }
  }, [])

  useEffect(() => {
    const checkMemory = () => {
      if (performance.memory) {
        const memUsage = performance.memory.usedJSHeapSize / 1024 / 1024
        if (memUsage > 200) { 
          console.warn('High memory usage:', memUsage, 'MB')
        }
      }
    }

    const interval = setInterval(checkMemory, 5000)
    return () => clearInterval(interval)
  }, [])

  return {
    fps,
    frameCount
  }
}