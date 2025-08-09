'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Star, ExternalLink, Heart, Eye } from 'lucide-react';
import { decodeHtmlEntities } from '@/src/presentation/utils/htmlDecoder';

interface Project {
  project_id: number;
  name: string;
  description: string;
  logo_url?: string;
  category: string;
  hearts?: number;
  views?: number;
  website_url?: string;
  github_url?: string;
}

interface FeaturedProjectsProps {
  projects: Project[];
}

export default function FeaturedProjects({ projects }: FeaturedProjectsProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hoveredProject, setHoveredProject] = useState<number | null>(null);

  // Auto-rotate every 6 seconds
  useEffect(() => {
    if (projects.length === 0) return;
    
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % projects.length);
    }, 6000);
    
    return () => clearInterval(interval);
  }, [projects.length]);

  if (projects.length === 0) return null;

  const currentProject = projects[currentIndex];
  const nextProject = projects[(currentIndex + 1) % projects.length];
  const prevProject = projects[(currentIndex - 1 + projects.length) % projects.length];
  
  // Helper function to get image URL with fallback
  const getImageUrl = (project: Project) => {
    return project.logo_url || `https://picsum.photos/400/300?random=${project.project_id}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      className="relative mb-20 overflow-hidden"
    >
      {/* Background with gradient */}
      <div className="absolute inset-0 bg-gray-900/80 rounded-3xl" />
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/40 via-blue-900/30 to-pink-900/40 rounded-3xl" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent rounded-3xl" />
      
      {/* Floating background elements */}
      <div className="absolute top-10 left-10 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-10 right-10 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
      <div className="absolute top-1/2 left-1/4 w-24 h-24 bg-pink-500/10 rounded-full blur-2xl animate-pulse delay-2000" />

      <div className="relative z-10 p-8 md:p-12">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg">
              <Star className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-white">Featured Projects</h2>
              <p className="text-gray-300 text-sm">Spotlight on innovation</p>
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentIndex((prev) => (prev - 1 + projects.length) % projects.length)}
              className="p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-xl transition-all duration-300 hover:scale-110"
            >
              <ChevronLeft className="w-5 h-5 text-white" />
            </button>
            <button
              onClick={() => setCurrentIndex((prev) => (prev + 1) % projects.length)}
              className="p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-xl transition-all duration-300 hover:scale-110"
            >
              <ChevronRight className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Project Info */}
          <motion.div
            key={currentProject.id}
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500/20 to-pink-500/20 backdrop-blur-md border border-purple-500/30 rounded-full">
              <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse" />
              <span className="text-purple-300 text-sm font-medium">{decodeHtmlEntities(currentProject.category)}</span>
            </div>

            <h3 className="text-4xl md:text-5xl font-bold text-white leading-tight">
              {decodeHtmlEntities(currentProject.name)}
            </h3>

            <p className="text-xl text-gray-300 leading-relaxed">
              {decodeHtmlEntities(currentProject.description)}
            </p>

            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-red-400" />
                <span className="text-white font-medium">{currentProject.hearts || 0}</span>
              </div>
              <div className="flex items-center gap-2">
                <Eye className="w-5 h-5 text-blue-400" />
                <span className="text-white font-medium">{currentProject.views || 0}</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <a
                href={currentProject.website_url || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
              >
                <ExternalLink className="w-4 h-4" />
                Visit Project
              </a>
              {currentProject.github_url && (
                <a
                  href={currentProject.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gray-800/50 hover:bg-gray-700/50 text-white font-medium rounded-xl transition-all duration-300 backdrop-blur-md border border-gray-600/30"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
                  </svg>
                  GitHub
                </a>
              )}
            </div>
          </motion.div>

          {/* Floating Project Panels */}
          <div className="relative h-96 lg:h-[500px]">
            {/* Current Project - Center */}
            <motion.div
              key={`current-${currentProject.id}`}
              initial={{ opacity: 0, scale: 0.8, rotateY: -30 }}
              animate={{ 
                opacity: 1, 
                scale: 1, 
                rotateY: 0,
                z: 0
              }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-80 cursor-pointer z-20"
              onMouseEnter={() => setHoveredProject(currentProject.project_id)}
              onMouseLeave={() => setHoveredProject(null)}
            >
              <div className="relative w-full h-full">
                {/* Glass background with solid base */}
                <div className="absolute inset-0 bg-gray-900/95 backdrop-blur-xl rounded-2xl border border-white/20 shadow-2xl" />
                
                {/* Project image */}
                <div className="absolute inset-4 rounded-xl overflow-hidden bg-gray-800">
                  <img
                    src={getImageUrl(currentProject)}
                    alt={decodeHtmlEntities(currentProject.name)}
                    className={`w-full h-full object-cover transition-all duration-500 ${
                      hoveredProject === currentProject.project_id ? 'scale-110' : 'scale-100'
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                </div>

                {/* Project info overlay */}
                <div className="absolute bottom-4 left-4 right-4">
                  <h4 className="text-white font-bold text-lg mb-1">{decodeHtmlEntities(currentProject.name)}</h4>
                  <p className="text-gray-300 text-sm opacity-80">{decodeHtmlEntities(currentProject.category)}</p>
                </div>

                {/* Hover glow effect */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl opacity-0"
                  animate={{
                    opacity: hoveredProject === currentProject.project_id ? 1 : 0
                  }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </motion.div>

            {/* Next Project - Right */}
            <motion.div
              key={`next-${nextProject.id}`}
              initial={{ opacity: 0, x: 100, rotateY: 30 }}
              animate={{ 
                opacity: 0.6, 
                x: 80, 
                rotateY: 15,
                scale: 0.8
              }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="absolute top-1/2 left-1/2 transform -translate-y-1/2 w-56 h-72 cursor-pointer z-10"
              onClick={() => setCurrentIndex((currentIndex + 1) % projects.length)}
            >
              <div className="relative w-full h-full">
                <div className="absolute inset-0 bg-gray-900/90 backdrop-blur-lg rounded-2xl border border-white/10 shadow-xl" />
                <div className="absolute inset-3 rounded-xl overflow-hidden bg-gray-800">
                  <img
                    src={getImageUrl(nextProject)}
                    alt={nextProject.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40" />
                </div>
              </div>
            </motion.div>

            {/* Previous Project - Left */}
            <motion.div
              key={`prev-${prevProject.id}`}
              initial={{ opacity: 0, x: -100, rotateY: -30 }}
              animate={{ 
                opacity: 0.6, 
                x: -80, 
                rotateY: -15,
                scale: 0.8
              }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="absolute top-1/2 left-1/2 transform -translate-y-1/2 w-56 h-72 cursor-pointer z-10"
              onClick={() => setCurrentIndex((currentIndex - 1 + projects.length) % projects.length)}
            >
              <div className="relative w-full h-full">
                <div className="absolute inset-0 bg-gray-900/90 backdrop-blur-lg rounded-2xl border border-white/10 shadow-xl" />
                <div className="absolute inset-3 rounded-xl overflow-hidden bg-gray-800">
                  <img
                    src={getImageUrl(prevProject)}
                    alt={prevProject.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40" />
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Dots Indicator */}
        <div className="flex justify-center gap-2 mt-12">
          {projects.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentIndex 
                  ? 'bg-white shadow-lg scale-125' 
                  : 'bg-white/30 hover:bg-white/50'
              }`}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}