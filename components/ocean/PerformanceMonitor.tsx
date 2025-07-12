"use client";

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, useState, useCallback } from 'react';
import { useAppStore } from '@/stores/app-store';

interface PerformanceData {
  fps: number;
  frameTime: number;
  memoryUsage: number;
  drawCalls: number;
  triangles: number;
}

interface Props {
  performanceLevel: 'high' | 'medium' | 'low';
}

export function OceanPerformanceMonitor({ performanceLevel }: Props) {
  const { gl, scene } = useThree();
  const { setPerformanceMode, particleCount, setParticleCount } = useAppStore();
  
  const [performanceData, setPerformanceData] = useState<PerformanceData>({
    fps: 60,
    frameTime: 16.67,
    memoryUsage: 0,
    drawCalls: 0,
    triangles: 0
  });
  
  const frameTimeHistory = useRef<number[]>([]);
  const lastTime = useRef(performance.now());
  const frameCount = useRef(0);
  const adaptiveThrottleRef = useRef(0);
  const performanceCheckInterval = useRef(0);
  
  // 적응형 성능 조정
  const adaptPerformance = useCallback((avgFps: number) => {
    // FPS가 30 이하로 떨어지면 성능 모드 다운그레이드
    if (avgFps < 30 && performanceLevel !== 'low') {
      if (performanceLevel === 'high') {
        setPerformanceMode('medium');
      } else {
        setPerformanceMode('low');
      }
    }
    
    // 파티클 수 동적 조정
    if (avgFps < 25) {
      const newCount = Math.max(particleCount * 0.7, 20);
      setParticleCount(Math.floor(newCount));
    } else if (avgFps > 50 && particleCount < 200) {
      const newCount = Math.min(particleCount * 1.1, 200);
      setParticleCount(Math.floor(newCount));
    }
  }, [performanceLevel, particleCount, setPerformanceMode, setParticleCount]);
  
  // 성능 모니터링 훅
  useFrame((state, delta) => {
    frameCount.current++;
    
    // 프레임 시간 계산
    const currentTime = performance.now();
    const frameTime = currentTime - lastTime.current;
    lastTime.current = currentTime;
    
    // 프레임 시간 히스토리 관리 (최근 60프레임)
    frameTimeHistory.current.push(frameTime);
    if (frameTimeHistory.current.length > 60) {
      frameTimeHistory.current.shift();
    }
    
    // 5초마다 성능 데이터 업데이트 (성능 부하 감소)
    if (frameCount.current % 300 === 0) {
      const avgFrameTime = frameTimeHistory.current.reduce((a, b) => a + b, 0) / frameTimeHistory.current.length;
      const fps = Math.round(1000 / avgFrameTime);
      
      // 메모리 사용량 (가능한 경우)
      let memoryUsage = 0;
      if ((performance as any).memory) {
        memoryUsage = (performance as any).memory.usedJSHeapSize / 1024 / 1024; // MB
      }
      
      // 렌더링 정보
      const info = gl.info;
      
      const newPerformanceData: PerformanceData = {
        fps,
        frameTime: avgFrameTime,
        memoryUsage,
        drawCalls: info.render.calls,
        triangles: info.render.triangles
      };
      
      setPerformanceData(newPerformanceData);
      
      // 성능 적응 (10초마다)
      performanceCheckInterval.current++;
      if (performanceCheckInterval.current >= 2) {
        adaptPerformance(fps);
        performanceCheckInterval.current = 0;
      }
      
      // 렌더러 정보 리셋
      info.reset();
    }
    
    // 적응형 렌더링 스로틀링
    if (performanceData.fps < 20) {
      adaptiveThrottleRef.current++;
      if (adaptiveThrottleRef.current % 2 === 0) {
        return; // 프레임 스킵
      }
    }
  });
  
  // 쉐도우 맵 업데이트 최적화
  useEffect(() => {
    const updateShadows = () => {
      if (gl.shadowMap.enabled) {
        // 성능 레벨에 따른 쉐도우 업데이트 빈도 조정
        const updateFrequency = performanceLevel === 'high' ? 1 : 
                              performanceLevel === 'medium' ? 2 : 4;
        
        if (frameCount.current % updateFrequency === 0) {
          gl.shadowMap.needsUpdate = true;
        }
      }
    };
    
    const interval = setInterval(updateShadows, 100);
    return () => clearInterval(interval);
  }, [gl, performanceLevel]);
  
  // 메모리 정리 (가비지 컬렉션 힌트)
  useEffect(() => {
    const cleanup = () => {
      // 사용하지 않는 텍스처 및 지오메트리 정리
      scene.traverse((object: any) => {
        if (object.geometry) {
          object.geometry.dispose?.();
        }
        if (object.material) {
          if (Array.isArray(object.material)) {
            object.material.forEach((material: any) => {
              material.dispose?.();
              if (material.map) material.map.dispose?.();
              if (material.normalMap) material.normalMap.dispose?.();
              if (material.roughnessMap) material.roughnessMap.dispose?.();
            });
          } else {
            object.material.dispose?.();
            if (object.material.map) object.material.map.dispose?.();
            if (object.material.normalMap) object.material.normalMap.dispose?.();
            if (object.material.roughnessMap) object.material.roughnessMap.dispose?.();
          }
        }
      });
      
      // 강제 가비지 컬렉션 힌트 (development 환경에서만)
      if (process.env.NODE_ENV === 'development' && (window as any).gc) {
        (window as any).gc();
      }
    };
    
    // 30초마다 메모리 정리
    const interval = setInterval(cleanup, 30000);
    return () => clearInterval(interval);
  }, [scene]);
  
  // 디버그 정보 로깅 (development 환경에서만)
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.log('🌊 Ocean Performance Status:', {
        level: performanceLevel,
        fps: performanceData.fps,
        frameTime: `${performanceData.frameTime.toFixed(2)}ms`,
        memoryUsage: `${performanceData.memoryUsage.toFixed(2)}MB`,
        drawCalls: performanceData.drawCalls,
        triangles: performanceData.triangles,
        particleCount
      });
    }
  }, [performanceData, performanceLevel, particleCount]);
  
  return null; // 시각적 컴포넌트 없음 - 백그라운드 모니터링만
}