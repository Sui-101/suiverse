'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ExternalLink, Github, TrendingUp, Activity, Eye, 
  Image as ImageIcon, Loader2, AlertCircle, Globe
} from 'lucide-react';
import { DtoProjectResponse } from '@/src/infrastructure/api/generated/models';
import { useOGMetadata } from '@/hooks/useOGMetadata';

interface ProjectCardWithPreviewProps {
  project: DtoProjectResponse;
  index: number;
}

export default function ProjectCardWithPreview({ project, index }: ProjectCardWithPreviewProps) {
  const [isHovered, setIsHovered] = useState<boolean>(false);
  // Always fetch metadata on mount, not on hover
  const { metadata, loading, error } = useOGMetadata(project.website_url || null);

  // Get primary tag for category
  const primaryTag = project.tags?.split(',')[0]?.trim() || 'Project';
  
  // Format numbers
  const formatNumber = (num: number | undefined): string => {
    if (!num) return '0';
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toLocaleString();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 * index, duration: 0.5 }}
      whileHover={{ y: -4 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative h-full"
    >
      {/* Glow effect on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-600/0 to-blue-600/0 group-hover:from-purple-600/20 group-hover:to-blue-600/20 rounded-2xl blur-xl transition-all duration-500" />
      
      <div className="relative h-full bg-gray-900/50 backdrop-blur-sm border border-gray-800 group-hover:border-purple-500/50 rounded-2xl overflow-hidden transition-all duration-300">
        {/* Preview Image Section */}
        <div className="relative h-48 bg-gradient-to-br from-gray-800 to-gray-900 overflow-hidden">
          {metadata?.image ? (
            <motion.div
              initial={{ opacity: 0, scale: 1.1 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="relative w-full h-full"
            >
              <img 
                src={metadata.image} 
                alt={project.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/20 to-transparent" />
            </motion.div>
          ) : (
            <div className="relative w-full h-full flex items-center justify-center">
              {/* Animated gradient background */}
              <div className="absolute inset-0 bg-gradient-to-br from-purple-900/30 to-blue-900/30">
                <div className="absolute inset-0 bg-[url('/noise.png')] opacity-20" />
              </div>
              
              {/* Project Logo or Icon */}
              <div className="relative z-10 flex flex-col items-center gap-3">
                {loading ? (
                  <Loader2 className="w-12 h-12 text-purple-400 animate-spin" />
                ) : metadata?.favicon ? (
                  <img 
                    src={metadata.favicon}
                    alt=""
                    className="w-16 h-16 rounded-lg"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="w-20 h-20 bg-gradient-to-br from-purple-600/50 to-blue-600/50 rounded-2xl flex items-center justify-center">
                    <Globe className="w-10 h-10 text-white" />
                  </div>
                )}
                {metadata?.siteName && (
                  <span className="text-xs text-gray-400 font-medium">
                    {metadata.siteName}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Category Badge */}
          <div className="absolute top-3 left-3 px-3 py-1 bg-gray-900/80 backdrop-blur-sm rounded-full">
            <span className="text-xs font-medium text-purple-400">{primaryTag}</span>
          </div>
        </div>

        {/* Content Section */}
        <div className="p-6 space-y-4">
          {/* Title and Description */}
          <div>
            <h3 className="text-xl font-bold text-white group-hover:text-purple-400 transition-colors line-clamp-1">
              {project.name}
            </h3>
            {metadata?.title && metadata.title !== project.name && (
              <p className="text-sm text-gray-500 mt-1 line-clamp-1">
                {metadata.title}
              </p>
            )}
            <p className="text-gray-400 text-sm mt-3 line-clamp-2">
              {metadata?.description || project.summary || project.description}
            </p>
          </div>

          {/* Tags */}
          {project.tags && (
            <div className="flex flex-wrap gap-2">
              {project.tags.split(',').slice(0, 3).map((tag, i) => (
                <span 
                  key={i}
                  className="px-2 py-1 bg-gray-800/50 rounded-lg text-xs text-gray-400"
                >
                  {tag.trim()}
                </span>
              ))}
            </div>
          )}

          {/* Stats */}
          <div className="flex items-center justify-between pt-3 border-t border-gray-800">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5 text-gray-400">
                <TrendingUp className="w-4 h-4" />
                <span className="text-sm font-medium">{formatNumber(project.like_count)}</span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-400">
                <Eye className="w-4 h-4" />
                <span className="text-sm font-medium">{formatNumber(project.view_count)}</span>
              </div>
            </div>

            {/* Links */}
            <div className="flex items-center gap-2">
              {project.github_url && (
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="p-2 hover:bg-gray-800 rounded-lg transition-colors group/link"
                >
                  <Github className="w-4 h-4 text-gray-500 group-hover/link:text-white transition-colors" />
                </a>
              )}
              {project.website_url && (
                <a
                  href={project.website_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="p-2 hover:bg-gray-800 rounded-lg transition-colors group/link"
                >
                  <ExternalLink className="w-4 h-4 text-gray-500 group-hover/link:text-purple-400 transition-colors" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Hover Overlay with Additional Info */}
        {isHovered && metadata && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-gray-900 via-gray-900/95 to-transparent"
          >
            {metadata.url && metadata.url !== project.website_url && (
              <p className="text-xs text-gray-500 truncate">
                {metadata.url}
              </p>
            )}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}