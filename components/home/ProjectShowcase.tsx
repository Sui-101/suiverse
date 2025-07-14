'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api/client';
import Link from 'next/link';
import { ArrowRight, Github, Globe, Heart, Star, Users, Rocket } from 'lucide-react';
import { motion } from 'framer-motion';

// Enhanced Project Card Component
function ProjectCard({ project, index }: { project: any; index: number }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      viewport={{ once: true }}
      className="group relative h-full"
    >
      <div className="relative h-full overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900/50 to-gray-800/30 backdrop-blur-sm border border-gray-700/50 hover:border-purple-500/50 transition-all duration-300">
        {/* Gradient overlay animation */}
        <div className="absolute inset-0 bg-gradient-to-br from-purple-600/0 via-blue-600/0 to-pink-600/0 group-hover:from-purple-600/10 group-hover:via-blue-600/10 group-hover:to-pink-600/10 transition-all duration-500" />
        
        {/* Project image */}
        <div className="relative h-48 overflow-hidden bg-gradient-to-br from-purple-600/20 to-blue-600/20">
          {project.logo_url ? (
            <img
              src={project.logo_url}
              alt={project.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                <span className="text-3xl font-bold text-white">
                  {project.name?.charAt(0) || 'P'}
                </span>
              </div>
            </div>
          )}
          
          {/* Category badge */}
          {project.category && (
            <div className="absolute top-4 left-4">
              <span className="px-3 py-1 text-xs font-medium text-white bg-black/50 backdrop-blur-sm rounded-full">
                {project.category}
              </span>
            </div>
          )}
        </div>
        
        {/* Content */}
        <div className="relative p-6 flex flex-col h-[calc(100%-12rem)]">
          {/* Title and description */}
          <div className="flex-grow">
            <h3 className="text-xl font-bold text-white mb-2 line-clamp-1 group-hover:text-purple-300 transition-colors">
              {project.name}
            </h3>
            
            <p className="text-gray-400 line-clamp-3 mb-4">
              {project.description || 'An innovative project building on the Sui blockchain ecosystem.'}
            </p>
          </div>
          
          {/* Stats */}
          <div className="flex items-center gap-4 mb-4">
            <span className="flex items-center gap-1 text-sm text-gray-500">
              <Star className="w-4 h-4 text-yellow-400" />
              <span className="text-white">{project.stars || 0}</span>
            </span>
            <span className="flex items-center gap-1 text-sm text-gray-500">
              <Users className="w-4 h-4 text-blue-400" />
              <span className="text-white">{project.contributors || 0}</span>
            </span>
            <span className="flex items-center gap-1 text-sm text-gray-500">
              <Heart className="w-4 h-4 text-red-400" />
              <span className="text-white">{project.hearts || 0}</span>
            </span>
          </div>
          
          {/* Links */}
          <div className="flex items-center gap-3">
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-sm text-gray-400 hover:text-white transition-colors"
              >
                <Github className="w-4 h-4" />
                <span>Code</span>
              </a>
            )}
            {project.website_url && (
              <a
                href={project.website_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-sm text-gray-400 hover:text-white transition-colors"
              >
                <Globe className="w-4 h-4" />
                <span>Website</span>
              </a>
            )}
          </div>
        </div>
        
        {/* Hover effect glow */}
        <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl opacity-0 group-hover:opacity-20 blur transition-opacity duration-500" />
      </div>
    </motion.article>
  );
}

export default function ProjectShowcase() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await api.project.list({
          idx: 1,
          size: 6,
        });
        setProjects(response.items || []);
      } catch (error) {
        console.error('Failed to fetch projects:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  return (
    <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
      {/* Background decoration */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full filter blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full filter blur-3xl" />
      </div>
      
      {/* Section header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="text-center mb-16"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500/10 backdrop-blur-sm border border-purple-500/20 rounded-full mb-6">
          <Rocket className="w-5 h-5 text-purple-400" />
          <span className="text-sm font-medium text-purple-300">Innovation Hub</span>
        </div>
        
        <h2 className="text-5xl md:text-6xl font-bold text-white mb-6">
          Ecosystem{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400">
            Projects
          </span>
        </h2>
        <p className="text-xl text-gray-300 max-w-2xl mx-auto">
          Explore innovative applications and protocols pushing the boundaries of what's possible on Sui
        </p>
      </motion.div>
      
      {/* Projects grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-96 bg-gray-800/50 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {projects.map((project, index) => (
            <ProjectCard key={project.project_id} project={project} index={index} />
          ))}
        </div>
      )}
      
      {/* CTA section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        viewport={{ once: true }}
        className="text-center space-y-4"
      >
        <Link
          href="/projects"
          className="group inline-flex items-center gap-2 px-6 py-3 text-lg font-semibold text-purple-400 hover:text-purple-300 transition-all duration-300"
        >
          <span>Discover All Projects</span>
          <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
        
        <p className="text-gray-500">
          Have a project?{' '}
          <Link href="/projects/submit" className="text-purple-400 hover:text-purple-300 transition-colors">
            Submit for listing
          </Link>
        </p>
      </motion.div>
    </section>
  );
}