'use client';

import { motion } from 'framer-motion';
import { ProjectResponse } from '@/types/project';
import { ExternalLink, Github, Twitter, Heart, Globe } from 'lucide-react';
import Image from 'next/image';
import { BookmarkButton } from '@/components/bookmarks/BookmarkButton';
import { decodeHtmlEntities } from '@/src/presentation/utils/htmlDecoder';

// Utility function to extract text from domain entity or API data and decode HTML entities
const extractText = (text: any): string => {
  let extracted = '';
  if (typeof text === 'object' && text?._value) {
    extracted = text._value;
  } else {
    extracted = typeof text === 'string' ? text : '';
  }
  return decodeHtmlEntities(extracted);
};

interface ProjectCardProps {
  project: ProjectResponse;
  viewMode: 'grid' | 'list';
  onHeart: () => void;
  showBookmark?: boolean;
}

export default function ProjectCard({ project, viewMode, onHeart, showBookmark = true }: ProjectCardProps) {
  if (viewMode === 'list') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700 hover:border-blue-500 transition-all"
      >
        <div className="flex items-start gap-6">
          {project.logo && (
            <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-900 flex-shrink-0">
              <img
                src={project.logo.url}
                alt={extractText(project.name)}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          
          <div className="flex-1">
            <div className="flex items-start justify-between mb-2">
              <h3 className="text-xl font-semibold text-white">{extractText(project.name)}</h3>
              <div className="flex items-center gap-2">
                {showBookmark && (
                  <BookmarkButton
                    contentType="project"
                    contentId={project.project_id}
                    size="sm"
                    variant="icon"
                  />
                )}
                <button
                  onClick={onHeart}
                  className="flex items-center gap-1 px-3 py-1 rounded-lg bg-gray-700 hover:bg-gray-600 transition-colors"
                >
                  <Heart className="w-4 h-4 text-pink-400" />
                  <span className="text-sm text-gray-300">{project.hearts}</span>
                </button>
              </div>
            </div>
            
            <p className="text-gray-400 mb-3">{extractText(project.description)}</p>
            
            <div className="flex items-center gap-4">
              {project.website && (
                <a
                  href={project.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-blue-400 hover:text-blue-300"
                >
                  <Globe className="w-4 h-4" />
                  <span className="text-sm">Website</span>
                </a>
              )}
              {project.github && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-gray-400 hover:text-white"
                >
                  <Github className="w-4 h-4" />
                  <span className="text-sm">GitHub</span>
                </a>
              )}
              {project.twitter && (
                <a
                  href={project.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-gray-400 hover:text-white"
                >
                  <Twitter className="w-4 h-4" />
                  <span className="text-sm">Twitter</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -5 }}
      className="group bg-gray-800/50 backdrop-blur-sm rounded-xl overflow-hidden border border-gray-700 hover:border-blue-500 transition-all"
    >
      {/* Project Image/Logo */}
      <div className="h-48 bg-gradient-to-br from-blue-900/20 to-purple-900/20 relative overflow-hidden">
        {project.logo ? (
          <img
            src={project.logo.url}
            alt={extractText(project.name)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-6xl font-bold text-gray-700">
              {extractText(project.name).charAt(0).toUpperCase()}
            </div>
          </div>
        )}
        
        {/* Overlay with links */}
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
          {project.website && (
            <a
              href={project.website}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 bg-white/20 backdrop-blur-sm rounded-lg hover:bg-white/30 transition-colors"
            >
              <ExternalLink className="w-5 h-5 text-white" />
            </a>
          )}
          {project.github && (
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 bg-white/20 backdrop-blur-sm rounded-lg hover:bg-white/30 transition-colors"
            >
              <Github className="w-5 h-5 text-white" />
            </a>
          )}
          {project.twitter && (
            <a
              href={project.twitter}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 bg-white/20 backdrop-blur-sm rounded-lg hover:bg-white/30 transition-colors"
            >
              <Twitter className="w-5 h-5 text-white" />
            </a>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-xl font-semibold text-white group-hover:text-blue-400 transition-colors">
            {extractText(project.name)}
          </h3>
          <div className="flex items-center gap-2">
            {showBookmark && (
              <BookmarkButton
                contentType="project"
                contentId={project.project_id}
                size="sm"
                variant="icon"
              />
            )}
            <button
              onClick={onHeart}
              className="flex items-center gap-1 px-3 py-1 rounded-lg bg-gray-700 hover:bg-pink-600/20 transition-colors"
            >
              <Heart className="w-4 h-4 text-pink-400" />
              <span className="text-sm text-gray-300">{project.hearts}</span>
            </button>
          </div>
        </div>

        <p className="text-gray-400 mb-4 line-clamp-2">
          {extractText(project.description)}
        </p>

        {/* Categories */}
        <div className="flex flex-wrap gap-2">
          {project.categories.map((category) => (
            <span
              key={category.category_id}
              className="px-3 py-1 bg-blue-600/20 text-blue-400 rounded-full text-xs font-medium"
            >
              {extractText(category.name)}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}