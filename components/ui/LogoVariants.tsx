'use client';

import React from 'react';
import SuiVerseLogo from './SuiVerseLogo';

// Compact header logo for navigation
export const HeaderLogo: React.FC<{ className?: string }> = ({ className }) => (
  <div className="group">
    <SuiVerseLogo 
      variant="horizontal" 
      size="sm" 
      className={`transition-transform duration-300 group-hover:scale-110 ${className}`}
      animated={true}
    />
  </div>
);

// Hero section logo - large and prominent
export const HeroLogo: React.FC<{ className?: string }> = ({ className }) => (
  <SuiVerseLogo 
    variant="full" 
    size="xl" 
    className={className}
    animated={true}
  />
);

// Favicon/Icon only version
export const IconLogo: React.FC<{ size?: 'sm' | 'md' | 'lg' | 'xl'; className?: string }> = ({ 
  size = 'md', 
  className 
}) => (
  <SuiVerseLogo 
    variant="icon" 
    size={size} 
    className={className}
    animated={false}
  />
);

// Footer logo - minimal and elegant
export const FooterLogo: React.FC<{ className?: string }> = ({ className }) => (
  <SuiVerseLogo 
    variant="horizontal" 
    size="md" 
    className={className}
    animated={false}
  />
);

// Loading screen logo - animated
export const LoadingLogo: React.FC<{ className?: string }> = ({ className }) => (
  <div className={`flex flex-col items-center space-y-4 ${className}`}>
    <SuiVerseLogo 
      variant="icon" 
      size="lg" 
      animated={true}
    />
    <div className="w-16 h-1 bg-gradient-to-r from-blue-400 to-blue-600 rounded-full">
      <div className="h-full bg-gradient-to-r from-blue-300 to-blue-500 rounded-full animate-pulse"></div>
    </div>
  </div>
);

// Card logo for featured content
export const CardLogo: React.FC<{ className?: string }> = ({ className }) => (
  <SuiVerseLogo 
    variant="icon" 
    size="sm" 
    className={className}
    animated={false}
  />
);

// Authentication pages logo
export const AuthLogo: React.FC<{ className?: string }> = ({ className }) => (
  <SuiVerseLogo 
    variant="full" 
    size="lg" 
    className={className}
    animated={true}
  />
);