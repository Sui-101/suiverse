'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Star, Award, Shield, Sparkles } from 'lucide-react';
import Image from 'next/image';

interface Badge3DShowcaseProps {
  className?: string;
}

const badges = [
  {
    id: 1,
    image: '/badge1.png',
    title: 'Sui Fundamentals',
    description: 'Master the basics of Sui blockchain',
    color: 'from-blue-500 to-cyan-500',
    shadowColor: 'rgba(59, 130, 246, 0.3)',
    icon: Award,
    rotation: { x: -10, y: -15, z: 5 }
  },
  {
    id: 2,
    image: '/badge2.png',
    title: 'Smart Contract Expert',
    description: 'Advanced Move programming mastery',
    color: 'from-purple-500 to-pink-500',
    shadowColor: 'rgba(168, 85, 247, 0.3)',
    icon: Shield,
    rotation: { x: 5, y: 0, z: -3 }
  },
  {
    id: 3,
    image: '/badge3.png',
    title: 'DeFi Specialist',
    description: 'Decentralized finance expertise',
    color: 'from-emerald-500 to-teal-500',
    shadowColor: 'rgba(16, 185, 129, 0.3)',
    icon: Star,
    rotation: { x: -5, y: 15, z: 8 }
  }
];

export default function Badge3DShowcase({ className = '' }: Badge3DShowcaseProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const badgeRefs = useRef<(HTMLDivElement | null)[]>([]);
  
  // Mouse tracking for individual badge rotation
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  
  const rotateX = useSpring(useTransform(mouseY, [-300, 300], [10, -10]), {
    stiffness: 100,
    damping: 30
  });
  
  const rotateY = useSpring(useTransform(mouseX, [-300, 300], [-10, 10]), {
    stiffness: 100,
    damping: 30
  });

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        mouseX.set(event.clientX - centerX);
        mouseY.set(event.clientY - centerY);
        
        // Update mouse position for individual badge tracking
        setMousePos({ x: event.clientX, y: event.clientY });
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  // Calculate rotation for each badge based on mouse position
  const getBadgeRotation = (index: number) => {
    const badgeElement = badgeRefs.current[index];
    if (!badgeElement || (mousePos.x === 0 && mousePos.y === 0)) return { rotateX: 0, rotateY: 0 };

    const rect = badgeElement.getBoundingClientRect();
    const badgeCenterX = rect.left + rect.width / 2;
    const badgeCenterY = rect.top + rect.height / 2;
    
    const deltaX = mousePos.x - badgeCenterX;
    const deltaY = mousePos.y - badgeCenterY;
    
    // Calculate rotation angles with reduced sensitivity for smoother movement
    const maxRotation = 15;
    const sensitivity = 0.04;
    
    // Fixed rotation calculation - positive deltaY (mouse below) should rotate down (positive rotateX)
    const rotateY = Math.max(-maxRotation, Math.min(maxRotation, deltaX * sensitivity));
    const rotateX = Math.max(-maxRotation, Math.min(maxRotation, deltaY * sensitivity));
    
    
    return { rotateX, rotateY };
  };

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* Lighter background with depth */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-700/30 via-blue-700/15 to-purple-700/20 rounded-3xl" />
      <div 
        className="absolute inset-0 rounded-3xl" 
        style={{ background: 'radial-gradient(circle, transparent 30%, rgba(0,0,0,0.15) 100%)' }}
      />

      <div ref={containerRef} className="relative z-10 p-8 md:p-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 backdrop-blur-md border border-yellow-500/30 rounded-full mb-6">
            <Sparkles className="w-5 h-5 text-yellow-400" />
            <span className="text-yellow-300 font-medium">Certification Program</span>
          </div>
          
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Earn Your
            <span className="block bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 bg-clip-text text-transparent">
              NFT Certificates
            </span>
          </h2>
          
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Master Sui blockchain technology and earn prestigious certificates 
            that showcase your expertise to the world
          </p>
        </motion.div>

        {/* 3D Badge Showcase */}
        <div className="relative">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
            {badges.map((badge, index) => {
              const Icon = badge.icon;
              const isHovered = hoveredIndex === index;
              const badgeRotation = getBadgeRotation(index);
              
              return (
                <motion.div
                  key={badge.id}
                  ref={(el) => badgeRefs.current[index] = el}
                  initial={{ opacity: 0, y: 50, rotateX: 0 }}
                  animate={{ 
                    opacity: 1, 
                    y: 0,
                    rotateX: badgeRotation.rotateX,
                    rotateY: badgeRotation.rotateY,
                    rotateZ: 0
                  }}
                  transition={{ 
                    duration: isHovered ? 0.4 : 0.8,
                    delay: 0, // Remove staggered delay for simultaneous movement
                    type: "spring",
                    stiffness: isHovered ? 150 : 80,
                    damping: 40
                  }}
                  whileHover={{
                    scale: 1.1,
                    z: 50,
                    transition: { duration: 0.3 }
                  }}
                  onHoverStart={() => setHoveredIndex(index)}
                  onHoverEnd={() => setHoveredIndex(null)}
                  className="relative group cursor-pointer"
                  style={{ 
                    transformStyle: 'preserve-3d',
                    perspective: '1000px'
                  }}
                >
                  {/* Badge Container */}
                  <div className="relative">
                    {/* 3D Shadow */}
                    <div 
                      className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 w-32 h-8 rounded-full blur-xl transition-all duration-300"
                      style={{ 
                        backgroundColor: badge.shadowColor,
                        transform: `translateX(-50%) ${isHovered ? 'translateY(4px) scale(1.2)' : 'translateY(0) scale(1)'}`
                      }}
                    />
                    
                    {/* 3D Badge with thickness */}
                    <div className="relative">
                      <div className="relative">
                        <div className="w-56 h-56 mx-auto relative" style={{ perspective: '1000px' }}>
                          {/* 3D Base shadow for depth */}
                          <div 
                            className="absolute inset-0 rounded-full blur-xl opacity-30 translate-y-6 translate-x-2"
                            style={{ backgroundColor: '#1e293b' }}
                          />
                          
                          {/* Dark Premium Metal Badge Design */}
                          
                          {/* Lighter base shadow */}
                          <div
                            className="absolute inset-0 rounded-full"
                            style={{
                              transform: 'translateZ(-30px)',
                              background: 'rgba(0, 0, 0, 0.2)',
                              filter: 'blur(15px)',
                              scale: '1.1',
                              zIndex: 80
                            }}
                          />
                          
                          {/* Clean badge display - no circles */}
                          <div 
                            className="relative w-56 h-56 mx-auto flex items-center justify-center"
                            style={{
                              transform: 'translateZ(0px)',
                              zIndex: 100
                            }}
                          >
                            {/* Direct badge image */}
                            <div 
                              className="relative w-full h-full z-20"
                              style={{
                                filter: isHovered 
                                  ? 'brightness(0.95) contrast(1.1) saturate(0.95) drop-shadow(0 16px 32px rgba(0,0,0,0.4))' 
                                  : 'brightness(0.85) contrast(1.05) saturate(0.9) drop-shadow(0 12px 24px rgba(0,0,0,0.3))',
                                transition: 'all 0.3s ease-out',
                                transform: isHovered ? 'scale(1.08) translateZ(8px)' : 'scale(1) translateZ(0px)',
                                transformStyle: 'preserve-3d'
                              }}
                            >
                              <Image
                                src={badge.image}
                                alt={badge.title}
                                width={224}
                                height={224}
                                className="object-contain w-full h-full"
                                quality={100}
                                priority={true}
                                style={{
                                  imageRendering: 'crisp-edges',
                                  WebkitImageRendering: 'crisp-edges',
                                  filter: `
                                    drop-shadow(0 8px 16px rgba(0,0,0,0.5))
                                    drop-shadow(0 0 12px rgba(255,255,255,0.08))
                                  `
                                }}
                              />
                            </div>
                          </div>
                          
                          {/* Dark metal floating icon */}
                          <motion.div
                            animate={{
                              y: isHovered ? -8 : 0,
                              rotate: isHovered ? 12 : 0,
                              scale: isHovered ? 1.15 : 1
                            }}
                            transition={{
                              type: "spring",
                              stiffness: 250,
                              damping: 25
                            }}
                            className="absolute -top-4 -right-4 w-14 h-14 rounded-full flex items-center justify-center"
                            style={{
                              background: `
                                radial-gradient(circle at 25% 25%, rgba(255, 255, 255, 0.12) 0%, transparent 60%),
                                linear-gradient(135deg, 
                                  ${badge.color.includes('blue') ? 'hsl(220, 25%, 25%)' : 
                                    badge.color.includes('purple') ? 'hsl(280, 25%, 25%)' : 
                                    'hsl(160, 25%, 25%)'} 0%,
                                  ${badge.color.includes('blue') ? 'hsl(220, 30%, 18%)' : 
                                    badge.color.includes('purple') ? 'hsl(280, 30%, 18%)' : 
                                    'hsl(160, 30%, 18%)'} 50%,
                                  ${badge.color.includes('blue') ? 'hsl(220, 20%, 12%)' : 
                                    badge.color.includes('purple') ? 'hsl(280, 20%, 12%)' : 
                                    'hsl(160, 20%, 12%)'} 100%)
                              `,
                              border: `2px solid ${badge.color.includes('blue') ? 'hsl(220, 35%, 35%)' : 
                                                    badge.color.includes('purple') ? 'hsl(280, 35%, 35%)' : 
                                                    'hsl(160, 35%, 35%)'}`,
                              boxShadow: `
                                0 8px 20px rgba(0, 0, 0, 0.5),
                                0 0 0 1px rgba(255, 255, 255, 0.05),
                                inset 0 1px 0 rgba(255, 255, 255, 0.15),
                                inset 0 -1px 0 rgba(0, 0, 0, 0.4),
                                0 0 15px ${badge.color.includes('blue') ? 'rgba(59, 130, 246, 0.2)' : 
                                           badge.color.includes('purple') ? 'rgba(147, 51, 234, 0.2)' : 
                                           'rgba(16, 185, 129, 0.2)'}
                              `,
                              transform: 'translateZ(5px)',
                              zIndex: 120
                            }}
                          >
                            <Icon 
                              className="w-6 h-6"
                              style={{
                                color: badge.color.includes('blue') ? '#60a5fa' : 
                                       badge.color.includes('purple') ? '#a855f7' : 
                                       '#34d399',
                                filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.4))',
                                transform: isHovered ? 'scale(1.1)' : 'scale(1)',
                                transition: 'all 0.3s ease'
                              }}
                            />
                            
                            {/* Metal surface highlight */}
                            <div 
                              className="absolute inset-1 rounded-full pointer-events-none"
                              style={{
                                background: `
                                  linear-gradient(135deg, 
                                    rgba(255, 255, 255, 0.2) 0%,
                                    transparent 40%,
                                    transparent 60%,
                                    rgba(255, 255, 255, 0.08) 100%)
                                `,
                                mixBlendMode: 'overlay'
                              }}
                            />
                          </motion.div>
                        </div>
                      </div>
                      
                      {/* Badge Info - Only show on hover, enhanced text */}
                      <motion.div
                        className="text-center mt-8"
                        animate={{
                          opacity: isHovered ? 1 : 0,
                          y: isHovered ? 0 : 10
                        }}
                        transition={{ duration: 0.3 }}
                      >
                        <h3 
                          className="text-2xl font-bold text-white mb-3"
                          style={{
                            textShadow: '0 2px 4px rgba(0,0,0,0.8), 0 0 8px rgba(0,0,0,0.4)',
                            fontWeight: '800',
                            letterSpacing: '0.025em',
                            WebkitFontSmoothing: 'antialiased',
                            MozOsxFontSmoothing: 'grayscale'
                          }}
                        >
                          {badge.title}
                        </h3>
                        <p 
                          className="text-gray-200 text-base leading-relaxed font-medium"
                          style={{
                            textShadow: '0 1px 3px rgba(0,0,0,0.6), 0 0 6px rgba(0,0,0,0.3)',
                            letterSpacing: '0.015em',
                            WebkitFontSmoothing: 'antialiased',
                            MozOsxFontSmoothing: 'grayscale'
                          }}
                        >
                          {badge.description}
                        </p>
                      </motion.div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Call to Action */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="text-center mt-16"
        >
          <div className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600/20 to-purple-600/20 backdrop-blur-md border border-blue-500/30 rounded-full text-blue-300 text-sm font-medium mb-4">
            <Award className="w-4 h-4" />
            <span>Start Your Certification Journey</span>
          </div>
          
          <p className="text-gray-400 max-w-md mx-auto">
            Complete courses, pass assessments, and earn these prestigious digital badges 
            that verify your Sui blockchain expertise.
          </p>
        </motion.div>
      </div>
    </div>
  );
}