'use client';

import React from 'react';

interface SuiVerseLogoProps {
  variant?: 'full' | 'icon' | 'horizontal';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  animated?: boolean;
}

const SuiVerseLogo: React.FC<SuiVerseLogoProps> = ({ 
  variant = 'full', 
  size = 'md', 
  className = '',
  animated = true 
}) => {
  const sizeClasses = {
    sm: 'h-10',
    md: 'h-16',
    lg: 'h-20', 
    xl: 'h-28'
  };

  const textSizes = {
    sm: 'text-xl',
    md: 'text-2xl',
    lg: 'text-3xl',
    xl: 'text-4xl'
  };

  const LogoIcon = ({ iconSize }: { iconSize: string }) => (
    <div className={`relative ${iconSize} aspect-square`}>
      <svg 
        viewBox="0 0 120 120" 
        className={`w-full h-full ${animated ? 'animate-cube-float' : ''}`}
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Enhanced Gradient Definitions */}
        <defs>
          {/* Main face gradients with metallic feel */}
          <linearGradient id="topFaceGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#60a5fa" stopOpacity="1" />
            <stop offset="50%" stopColor="#3b82f6" stopOpacity="1" />
            <stop offset="100%" stopColor="#2563eb" stopOpacity="1" />
          </linearGradient>
          
          <linearGradient id="leftFaceGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#1e40af" stopOpacity="0.95" />
          </linearGradient>
          
          <linearGradient id="rightFaceGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.9" />
          </linearGradient>
          
          {/* Shimmer gradient for highlights */}
          <linearGradient id="shimmerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          
          {/* Advanced filters */}
          <filter id="outerGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
            <feFlood floodColor="#3b82f6" floodOpacity="0.3" />
            <feComposite in2="coloredBlur" operator="in" />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          
          <filter id="innerShadow">
            <feGaussianBlur in="SourceAlpha" stdDeviation="3"/>
            <feOffset dx="0" dy="2" result="offsetblur"/>
            <feFlood floodColor="#000000" floodOpacity="0.2"/>
            <feComposite in2="offsetblur" operator="in"/>
            <feMerge>
              <feMergeNode/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
          
          {/* Pattern for texture */}
          <pattern id="microPattern" x="0" y="0" width="2" height="2" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.5" fill="#ffffff" opacity="0.05" />
          </pattern>
        </defs>

        {/* Background circle for depth */}
        <circle cx="60" cy="60" r="50" fill="#1e293b" opacity="0.1" />

        {/* Main 3D Cube with enhanced geometry */}
        <g transform="translate(60, 60)" filter="url(#outerGlow)">
          {/* Shadow beneath cube */}
          <ellipse cx="0" cy="25" rx="25" ry="8" fill="#000000" opacity="0.2" 
                   className={animated ? 'animate-pulse' : ''} />
          
          {/* Back faces (hidden) for depth */}
          <g opacity="0.3">
            <path d="M -25,-40 L 0,-50 L 0,-15 L -25,-5 Z" fill="#1e40af" />
            <path d="M 0,-50 L 25,-40 L 25,-5 L 0,-15 Z" fill="#1e40af" />
          </g>
          
          {/* Left face with gradient and texture */}
          <path
            d="M -25,-40 L -25,-5 L 0,5 L 0,-30 Z"
            fill="url(#leftFaceGrad)"
            filter="url(#innerShadow)"
          />
          <path
            d="M -25,-40 L -25,-5 L 0,5 L 0,-30 Z"
            fill="url(#microPattern)"
            opacity="0.5"
          />
          
          {/* Right face with gradient and texture */}
          <path
            d="M 0,-30 L 0,5 L 25,-5 L 25,-40 Z"
            fill="url(#rightFaceGrad)"
            filter="url(#innerShadow)"
          />
          <path
            d="M 0,-30 L 0,5 L 25,-5 L 25,-40 Z"
            fill="url(#microPattern)"
            opacity="0.4"
          />
          
          {/* Top face with gradient and shimmer */}
          <path
            d="M -25,-40 L 0,-50 L 25,-40 L 0,-30 Z"
            fill="url(#topFaceGrad)"
            filter="url(#innerShadow)"
          />
          <path
            d="M -25,-40 L 0,-50 L 25,-40 L 0,-30 Z"
            fill="url(#shimmerGrad)"
            opacity="0.3"
            className={animated ? 'animate-shimmer' : ''}
          />
          
          {/* Enhanced edge lines for definition */}
          <g stroke="#60a5fa" strokeWidth="1.5" fill="none" opacity="0.8">
            <path d="M -25,-40 L 0,-50 L 25,-40" />
            <path d="M -25,-40 L -25,-5" />
            <path d="M 25,-40 L 25,-5" />
            <path d="M 0,-50 L 0,-30" />
          </g>
          
          {/* Glowing corners */}
          <g>
            <circle cx="0" cy="-50" r="2.5" fill="#ffffff" opacity="0.9">
              <animate attributeName="opacity" values="0.9;0.6;0.9" dur="2s" repeatCount="indefinite" />
            </circle>
            <circle cx="-25" cy="-40" r="2" fill="#93c5fd" opacity="0.8" />
            <circle cx="25" cy="-40" r="2" fill="#93c5fd" opacity="0.8" />
            <circle cx="0" cy="-30" r="2.2" fill="#60a5fa" opacity="0.9" />
          </g>
          
          {/* Center glow effect */}
          <ellipse cx="0" cy="-25" rx="12" ry="6" fill="#60a5fa" opacity="0.2" 
                   className={animated ? 'animate-pulse' : ''} />
          
          {/* Subtle reflection on top face */}
          <path
            d="M -15,-38 L -5,-42 L 5,-38 L -5,-34 Z"
            fill="#ffffff"
            opacity="0.15"
          />
        </g>
      </svg>
    </div>
  );

  if (variant === 'icon') {
    return (
      <div className={className}>
        <LogoIcon iconSize={sizeClasses[size]} />
      </div>
    );
  }

  if (variant === 'horizontal') {
    return (
      <div className={`flex items-center space-x-3 ${className}`}>
        <LogoIcon iconSize={sizeClasses[size]} />
        <div className="flex items-baseline space-x-1">
          <span className={`font-bold bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent ${textSizes[size]}`}>
            Sui
          </span>
          <span className={`font-light text-gray-300 ${textSizes[size]}`}>
            Verse
          </span>
          <span className={`ml-2 px-2 py-0.5 text-xs font-semibold bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-full`}>
            beta
          </span>
        </div>
      </div>
    );
  }

  // Full logo (stacked)
  return (
    <div className={`flex flex-col items-center space-y-2 ${className}`}>
      <LogoIcon iconSize={sizeClasses[size]} />
      <div className="flex items-baseline space-x-1">
        <span className={`font-bold bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent ${textSizes[size]}`}>
          Sui
        </span>
        <span className={`font-light text-gray-300 ${textSizes[size]}`}>
          Verse
        </span>
        <span className={`ml-2 px-2 py-0.5 text-xs font-semibold bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-full`}>
          beta
        </span>
      </div>
    </div>
  );
};

export default SuiVerseLogo;