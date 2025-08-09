'use client';

import { useEffect, useState, ReactNode } from 'react';

interface WebGLErrorHandlerProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export default function WebGLErrorHandler({ children, fallback }: WebGLErrorHandlerProps) {
  const [webGLSupported, setWebGLSupported] = useState<boolean | null>(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const checkWebGLSupport = () => {
      try {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl2') || 
                   canvas.getContext('webgl') || 
                   canvas.getContext('experimental-webgl');
        
        if (!gl) {
          console.warn('WebGL not supported');
          setWebGLSupported(false);
          return;
        }

        // Check if context is lost
        if (gl.isContextLost && gl.isContextLost()) {
          console.warn('WebGL context lost');
          setWebGLSupported(false);
          return;
        }

        // Check for SwiftShader (software renderer)
        const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
        if (debugInfo) {
          const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
          if (renderer && renderer.toLowerCase().includes('swiftshader')) {
            console.warn('SwiftShader detected - WebGL performance may be limited');
          }
        }

        setWebGLSupported(true);
      } catch (error) {
        console.error('Error checking WebGL support:', error);
        setWebGLSupported(false);
      }
    };

    checkWebGLSupport();

    // Handle WebGL context lost events
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      console.error('WebGL context lost');
      setHasError(true);
    };

    const handleContextRestored = () => {
      console.log('WebGL context restored');
      setHasError(false);
      checkWebGLSupport();
    };

    window.addEventListener('webglcontextlost', handleContextLost);
    window.addEventListener('webglcontextrestored', handleContextRestored);

    return () => {
      window.removeEventListener('webglcontextlost', handleContextLost);
      window.removeEventListener('webglcontextrestored', handleContextRestored);
    };
  }, []);

  // Error boundary for Three.js errors
  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      if (event.message.includes('WebGL') || 
          event.message.includes('THREE') ||
          event.message.includes('BindToCurrentSequence')) {
        event.preventDefault();
        console.error('WebGL Error caught:', event.message);
        setHasError(true);
      }
    };

    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, []);

  if (webGLSupported === null) {
    // Still checking
    return null;
  }

  if (!webGLSupported || hasError) {
    return (
      <>
        {fallback || (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-900/20 to-purple-900/20">
            <div className="text-center p-8">
              <h3 className="text-xl font-semibold text-gray-300 mb-2">
                3D Graphics Not Available
              </h3>
              <p className="text-gray-400 text-sm">
                Your browser or device doesn't support WebGL for 3D graphics.
              </p>
            </div>
          </div>
        )}
      </>
    );
  }

  return <>{children}</>;
}