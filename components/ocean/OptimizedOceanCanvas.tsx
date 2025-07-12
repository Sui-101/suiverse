import { Canvas } from '@react-three/fiber'
import { Suspense, memo, useEffect } from 'react'
import { useAppStore } from '@/stores/app-store'
import { ErrorBoundary } from 'react-error-boundary'
import { ParticleSystem } from './ParticleSystem'
import { OceanNodes } from './OceanNodes'
import OceanBackground from '../OceanBackground'

const OceanLoadingSkeleton = memo(() => (
  <div className="w-full h-screen bg-gradient-to-b from-blue-900 to-blue-950 flex items-center justify-center">
    <div className="text-white text-xl animate-pulse">
      Loading Sui Universe...
    </div>
  </div>
))


const OceanScene = memo(() => {
    const { performanceMode, particleCount } = useAppStore()
    
    return (
      <>

        {performanceMode !== 'low' && (
          <Suspense fallback={null}>
            <ParticleSystem count={particleCount} />
          </Suspense>
        )}
        
        <Suspense fallback={null}>
          <OceanNodes />
        </Suspense>
        
        <Suspense fallback={null}>
          <OceanBackground quality={performanceMode} />
        </Suspense>
      </>
    )
  })
  
  const OptimizedOceanCanvas = memo(() => {
    const { setPerformanceMode } = useAppStore()
    
    // 성능 자동 감지
    useEffect(() => {
      const detectPerformance = () => {
        // GPU 정보 감지
        const canvas = document.createElement('canvas')
        const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
        
        if (!gl) {
          setPerformanceMode('low')
          return
        }
        
        const debugInfo = gl.getExtension('WEBGL_debug_renderer_info')
        const renderer = debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) : ''
        
        // 저사양 GPU 감지
        if (renderer.includes('Intel') || renderer.includes('Software')) {
          setPerformanceMode('medium')
        }
        
        // 메모리 감지
        if (navigator.deviceMemory && navigator.deviceMemory < 4) {
          setPerformanceMode('low')
        }
      }
      
      detectPerformance()
    }, [setPerformanceMode])
    
    return (
      <ErrorBoundary
        fallback={<OceanLoadingSkeleton />}
        onError={(error) => console.error('Ocean Canvas Error:', error)}
      >
        <Canvas
          dpr={[1, 2]} 
          performance={{ min: 0.8 }} 
          gl={{
            antialias: false,
            alpha: false,
            powerPreference: 'high-performance',
            stencil: false,
            depth: true,
          }}
          camera={{
            position: [0, 0, 10],
            fov: 75,
            near: 0.1,
            far: 1000,
          }}
          style={{ background: '#001122' }}
        >
          <OceanScene />
        </Canvas>
      </ErrorBoundary>
    )
  })
  
  export default OptimizedOceanCanvas
  
  