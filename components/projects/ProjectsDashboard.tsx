'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/providers/AuthProvider';
import { api } from '@/lib/api/client';
import { ProjectResponse } from '@/types/project';
import { CategoryResponse } from '@/types/category';
import ProjectCard from './ProjectCard';
import ProjectFilters from './ProjectFilters';
import SubmitProjectModal from './SubmitProjectModal';
import { 
  Plus, 
  Search, 
  Grid3X3, 
  List,
  TrendingUp,
  Heart,
  Clock
} from 'lucide-react';

export default function ProjectsDashboard() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<ProjectResponse[]>([]);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'recent' | 'popular' | 'trending'>('recent');
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    tags: [] as string[],
  });

  useEffect(() => {
    loadData();
  }, [filters, sortBy]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load projects
      let projectResponse;
      if (filters.search) {
        projectResponse = await api.project.search(filters.search, { idx: 1, size: 50 });
      } else {
        projectResponse = await api.project.list({ idx: 1, size: 50 });
      }
      
      // Sort projects
      let sortedProjects = [...projectResponse.items];
      if (sortBy === 'popular') {
        sortedProjects.sort((a, b) => b.hearts - a.hearts);
      } else if (sortBy === 'trending') {
        // Sort by hearts in last 7 days (would need API support)
        sortedProjects.sort((a, b) => b.hearts - a.hearts);
      }
      
      // Filter by category
      if (filters.category) {
        sortedProjects = sortedProjects.filter(p => 
          p.categories.some(c => c.category_id === parseInt(filters.category))
        );
      }
      
      setProjects(sortedProjects);
      
      // Load categories
      const categoryResponse = await api.category.listProjects({ idx: 1, size: 50 });
      setCategories(categoryResponse.items);
    } catch (error) {
      console.error('Failed to load projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleHeart = async (projectId: number) => {
    if (!user) {
      alert('Please login to heart projects');
      return;
    }

    try {
      await api.project.heart(projectId);
      // Update local state
      setProjects(prev => prev.map(p => 
        p.project_id === projectId 
          ? { ...p, hearts: p.hearts + 1 }
          : p
      ));
    } catch (error) {
      console.error('Failed to heart project:', error);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-12 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl font-bold text-white mb-4"
        >
          Ecosystem Projects
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-xl text-gray-300 max-w-3xl mx-auto"
        >
          Discover and explore innovative projects building on Sui. 
          From DeFi to gaming, see what's possible on the most scalable blockchain.
        </motion.p>
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        {/* Search */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search projects..."
            value={filters.search}
            onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
            className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Filters */}
        <ProjectFilters
          categories={categories}
          filters={filters}
          onChange={setFilters}
        />

        {/* Sort */}
        <div className="flex gap-2">
          <SortButton
            active={sortBy === 'recent'}
            onClick={() => setSortBy('recent')}
            icon={<Clock className="w-4 h-4" />}
            label="Recent"
          />
          <SortButton
            active={sortBy === 'popular'}
            onClick={() => setSortBy('popular')}
            icon={<Heart className="w-4 h-4" />}
            label="Popular"
          />
          <SortButton
            active={sortBy === 'trending'}
            onClick={() => setSortBy('trending')}
            icon={<TrendingUp className="w-4 h-4" />}
            label="Trending"
          />
        </div>

        {/* View Mode */}
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-3 rounded-lg transition-colors ${
              viewMode === 'grid'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-800 text-gray-400 hover:text-white'
            }`}
          >
            <Grid3X3 className="w-5 h-5" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-3 rounded-lg transition-colors ${
              viewMode === 'list'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-800 text-gray-400 hover:text-white'
            }`}
          >
            <List className="w-5 h-5" />
          </button>
        </div>

        {/* Submit Project */}
        {user && (
          <button
            onClick={() => setShowSubmitModal(true)}
            className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition-all"
          >
            <Plus className="w-5 h-5" />
            Submit Project
          </button>
        )}
      </div>

      {/* Projects Grid/List */}
      {loading ? (
        <div className={viewMode === 'grid' 
          ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" 
          : "space-y-4"
        }>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="h-64 bg-gray-800 rounded-lg" />
            </div>
          ))}
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={viewMode}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={viewMode === 'grid' 
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" 
              : "space-y-4"
            }
          >
            {projects.map((project) => (
              <ProjectCard
                key={project.project_id}
                project={project}
                viewMode={viewMode}
                onHeart={() => handleHeart(project.project_id)}
              />
            ))}
          </motion.div>
        </AnimatePresence>
      )}

      {/* Empty State */}
      {!loading && projects.length === 0 && (
        <div className="text-center py-16">
          <div className="w-24 h-24 mx-auto mb-4 text-gray-600">
            <Grid3X3 className="w-full h-full" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">No projects found</h3>
          <p className="text-gray-400">Try adjusting your filters or search query</p>
        </div>
      )}

      {/* Submit Project Modal */}
      {showSubmitModal && (
        <SubmitProjectModal
          categories={categories}
          onClose={() => setShowSubmitModal(false)}
          onSuccess={() => {
            setShowSubmitModal(false);
            loadData();
          }}
        />
      )}
    </div>
  );
}

function SortButton({ 
  active, 
  onClick, 
  icon, 
  label 
}: { 
  active: boolean; 
  onClick: () => void; 
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`
        flex items-center gap-2 px-4 py-3 rounded-lg font-medium transition-all
        ${active 
          ? 'bg-blue-600 text-white' 
          : 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'
        }
      `}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}