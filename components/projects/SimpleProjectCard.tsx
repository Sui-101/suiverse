'use client';

import { motion } from 'framer-motion';
import { ExternalLink, Github, Heart, Globe } from 'lucide-react';
import Image from 'next/image';
import { decodeHtmlEntities } from '@/src/presentation/utils/htmlDecoder';

interface Project {
  project_id: number;
  name: string;
  description: string;
  category: string;
  logo_url: string;
  website_url: string;
  github_url: string;
  hearts: number;
  stars: number;
  contributors: number;
  status: string;
}

interface SimpleProjectCardProps {
  project: Project;
}

export default function SimpleProjectCard({ project }: SimpleProjectCardProps) {
  return (
    <motion.div
      whileHover={{ y: -5, scale: 1.02 }}
      className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700 hover:border-blue-500/50 transition-all group"
    >
      {/* Project Logo */}
      <div className="flex items-center gap-4 mb-4">
        <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-700 flex-shrink-0">
          <Image
            src={project.logo_url}
            alt={`${decodeHtmlEntities(project.name)} logo`}
            width={48}
            height={48}
            className="w-full h-full object-cover"
            onError={(e) => {
              // Fallback to a placeholder
              (e.target as HTMLImageElement).src = 'https://via.placeholder.com/48/374151/9CA3AF?text=' + decodeHtmlEntities(project.name).charAt(0);
            }}
          />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-white group-hover:text-blue-400 transition-colors truncate">
            {decodeHtmlEntities(project.name)}
          </h3>
          <div className="flex items-center gap-2">
            <span className="px-2 py-1 bg-blue-500/20 text-blue-300 text-xs rounded-full">
              {project.category}
            </span>
          </div>
        </div>
      </div>

      {/* Description */}
      <p className="text-gray-300 text-sm mb-4 overflow-hidden" style={{
        display: '-webkit-box',
        WebkitLineClamp: 3,
        WebkitBoxOrient: 'vertical',
        maxHeight: '4.5rem'
      }}>
        {decodeHtmlEntities(project.description)}
      </p>

      {/* Stats */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4 text-sm text-gray-400">
          <div className="flex items-center gap-1">
            <Heart className="w-4 h-4 text-red-400" />
            <span>{project.hearts}</span>
          </div>
          {project.stars > 0 && (
            <div className="flex items-center gap-1">
              <Github className="w-4 h-4" />
              <span>{project.stars}</span>
            </div>
          )}
        </div>
      </div>

      {/* Links */}
      <div className="flex items-center gap-2">
        {project.website_url && (
          <a
            href={project.website_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors"
          >
            <Globe className="w-4 h-4" />
            Visit
          </a>
        )}
        {project.github_url && (
          <a
            href={project.github_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 px-3 py-2 bg-gray-700 hover:bg-gray-600 text-white text-sm rounded-lg transition-colors"
          >
            <Github className="w-4 h-4" />
            Code
          </a>
        )}
        <a
          href={project.website_url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 px-3 py-2 bg-gray-700 hover:bg-gray-600 text-white text-sm rounded-lg transition-colors ml-auto"
        >
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    </motion.div>
  );
}