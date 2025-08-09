'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Rocket } from 'lucide-react';
import { motion } from 'framer-motion';
import ProjectCardWithPreview from '@/components/projects/ProjectCardWithPreview';
import { DtoProjectResponse } from '@/src/infrastructure/api/generated/models';


export default function ProjectShowcase() {
  const [projects, setProjects] = useState<DtoProjectResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        // Fetch from mock API - same as projects page
        const response = await fetch('/api/projects/mock?page=1&perPage=6');
        
        if (!response.ok) {
          throw new Error('Failed to fetch projects');
        }
        
        const data = await response.json();
        
        if (data.success && data.data) {
          // Use the projects directly as they match DtoProjectResponse
          setProjects(data.data.projects);
        }
      } catch (error) {
        console.error('Failed to fetch projects:', error);
        // Don't set fallback data - let it show empty state
        console.log('Using mock API failed, showing empty state');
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
          Explore innovative applications and protocols pushing the boundaries of what&apos;s possible on Sui
        </p>
      </motion.div>
      
      {/* Projects grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-96 bg-gray-800/50 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : projects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {projects.map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
            >
              <ProjectCardWithPreview 
                project={project} 
                index={index} 
              />
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-gray-400">No projects available at the moment.</p>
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