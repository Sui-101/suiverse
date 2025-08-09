'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Package, Search, Filter, ChevronLeft, ChevronRight,
  RefreshCw, MoreVertical, Edit, Trash2, Eye, EyeOff,
  CheckCircle, XCircle, Clock, AlertCircle, Star,
  Github, Globe, Calendar, Code, Tag, Users, 
  TrendingUp, MessageSquare, Heart, Bookmark
} from 'lucide-react';
import { useToast } from '@/src/presentation/contexts/ToastContext';
import { projectsApi } from '@/src/infrastructure/api/client';
import type { 
  DtoProjectResponse,
  DtoUpdateProjectRequest,
  DtoProjectListPagedResponse
} from '@/src/infrastructure/api/generated/models';
import { 
  DtoUpdateProjectRequestDevelopmentStatusEnum,
  DtoUpdateProjectRequestDifficultyEnum 
} from '@/src/infrastructure/api/generated/models';

interface ProjectFilters {
  status?: 'draft' | 'published' | 'archived';
  userId?: number;
  categoryId?: number;
  tags?: string;
  developmentStatus?: string;
  difficulty?: string;
  isOpensource?: boolean;
  isFeatured?: boolean;
}

export default function ProjectManager() {
  const [projects, setProjects] = useState<DtoProjectResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<ProjectFilters>({});
  const [selectedProjects, setSelectedProjects] = useState<Set<number>>(new Set());
  const [showFilters, setShowFilters] = useState(false);
  const [editingProject, setEditingProject] = useState<DtoProjectResponse | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const { showSuccess, showError } = useToast();

  const perPage = 10;

  // Fetch projects
  const fetchProjects = async () => {
    setLoading(true);
    try {
      const response = await projectsApi.v1ProjectsGet({
        page: currentPage,
        perPage,
        status: filters.status as any,
        userId: filters.userId,
        categoryId: filters.categoryId,
        tags: filters.tags,
        sort: 'updated_at' as any
      });

      if (response.data?.data) {
        setProjects(response.data.data);
        setTotalItems(response.data.meta?.total || 0);
        setTotalPages(response.data.meta?.total_pages || 1);
      }
    } catch (error) {
      console.error('Failed to fetch projects:', error);
      showError('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [currentPage, filters]);

  // Search projects
  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      fetchProjects();
      return;
    }

    setLoading(true);
    try {
      const response = await projectsApi.v1ProjectsSearchGet({
        q: searchQuery,
        page: currentPage,
        perPage
      });

      if (response.data?.data) {
        setProjects(response.data.data);
        setTotalItems(response.data.meta?.total || 0);
        setTotalPages(response.data.meta?.total_pages || 1);
      }
    } catch (error) {
      console.error('Failed to search projects:', error);
      showError('Failed to search projects');
    } finally {
      setLoading(false);
    }
  };

  // Toggle featured status
  const handleToggleFeatured = async (project: DtoProjectResponse) => {
    try {
      const updateData: DtoUpdateProjectRequest = {
        name: project.name,
        title: project.title,
        is_public: project.is_public
      };

      await projectsApi.v1ProjectsIdPut({
        id: project.id!,
        request: updateData
      });

      showSuccess(`Project ${project.is_featured ? 'unfeatured' : 'featured'} successfully`);
      fetchProjects();
    } catch (error) {
      showError('Failed to update featured status');
    }
  };

  // Toggle public/private status
  const handleTogglePublic = async (project: DtoProjectResponse) => {
    try {
      const updateData: DtoUpdateProjectRequest = {
        name: project.name,
        title: project.title,
        is_public: !project.is_public
      };

      await projectsApi.v1ProjectsIdPut({
        id: project.id!,
        request: updateData
      });

      showSuccess(`Project ${project.is_public ? 'made private' : 'made public'} successfully`);
      fetchProjects();
    } catch (error) {
      showError('Failed to update project visibility');
    }
  };

  // Delete project
  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this project? This action cannot be undone.')) return;
    
    try {
      await projectsApi.v1ProjectsIdDelete({ id });
      showSuccess('Project deleted successfully');
      fetchProjects();
    } catch (error) {
      showError('Failed to delete project');
    }
  };

  // Bulk delete
  const handleBulkDelete = async () => {
    if (!confirm(`Are you sure you want to delete ${selectedProjects.size} projects? This action cannot be undone.`)) return;
    
    try {
      await Promise.all(
        Array.from(selectedProjects).map(id => 
          projectsApi.v1ProjectsIdDelete({ id })
        )
      );
      showSuccess(`${selectedProjects.size} projects deleted successfully`);
      setSelectedProjects(new Set());
      fetchProjects();
    } catch (error) {
      showError('Failed to delete some projects');
    }
  };

  // Toggle project selection
  const toggleProjectSelection = (id: number) => {
    const newSelection = new Set(selectedProjects);
    if (newSelection.has(id)) {
      newSelection.delete(id);
    } else {
      newSelection.add(id);
    }
    setSelectedProjects(newSelection);
  };

  // Select all projects
  const toggleSelectAll = () => {
    if (selectedProjects.size === projects.length) {
      setSelectedProjects(new Set());
    } else {
      setSelectedProjects(new Set(projects.map(p => p.id!).filter(Boolean)));
    }
  };

  // Get status badge
  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'published':
        return (
          <span className="flex items-center gap-1 px-2 py-1 bg-green-500/20 text-green-400 rounded-full text-xs">
            <CheckCircle className="w-3 h-3" />
            Published
          </span>
        );
      case 'draft':
        return (
          <span className="flex items-center gap-1 px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-xs">
            <Clock className="w-3 h-3" />
            Draft
          </span>
        );
      case 'archived':
        return (
          <span className="flex items-center gap-1 px-2 py-1 bg-gray-500/20 text-gray-400 rounded-full text-xs">
            <XCircle className="w-3 h-3" />
            Archived
          </span>
        );
      default:
        return null;
    }
  };

  // Get development status badge
  const getDevelopmentStatusBadge = (status?: string) => {
    switch (status) {
      case 'active':
        return <span className="text-green-400 text-xs">Active</span>;
      case 'maintenance':
        return <span className="text-yellow-400 text-xs">Maintenance</span>;
      case 'completed':
        return <span className="text-blue-400 text-xs">Completed</span>;
      case 'deprecated':
        return <span className="text-red-400 text-xs">Deprecated</span>;
      default:
        return null;
    }
  };

  // Get difficulty badge
  const getDifficultyBadge = (difficulty?: string) => {
    switch (difficulty) {
      case 'beginner':
        return <span className="text-green-400 text-xs">Beginner</span>;
      case 'intermediate':
        return <span className="text-yellow-400 text-xs">Intermediate</span>;
      case 'advanced':
        return <span className="text-red-400 text-xs">Advanced</span>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Package className="w-7 h-7 text-purple-400" />
            Project Management
          </h2>
          <p className="text-gray-400 mt-1">Manage and moderate all projects</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg transition-colors"
          >
            <Filter className="w-4 h-4" />
            Filters
          </button>
          
          <button
            onClick={fetchProjects}
            className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Projects</p>
              <p className="text-2xl font-bold text-white">{totalItems}</p>
            </div>
            <Package className="w-8 h-8 text-purple-400" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Open Source</p>
              <p className="text-2xl font-bold text-white">
                {projects.filter(p => p.is_opensource).length}
              </p>
            </div>
            <Code className="w-8 h-8 text-green-400" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Featured</p>
              <p className="text-2xl font-bold text-white">
                {projects.filter(p => p.is_featured).length}
              </p>
            </div>
            <Star className="w-8 h-8 text-yellow-400" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Public</p>
              <p className="text-2xl font-bold text-white">
                {projects.filter(p => p.is_public).length}
              </p>
            </div>
            <Globe className="w-8 h-8 text-blue-400" />
          </div>
        </motion.div>
      </div>

      {/* Filters */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Status
                </label>
                <select
                  value={filters.status || ''}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value as any })}
                  className="w-full px-3 py-2 bg-gray-900/50 border border-gray-600 rounded-lg text-white"
                >
                  <option value="">All Status</option>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Development Status
                </label>
                <select
                  value={filters.developmentStatus || ''}
                  onChange={(e) => setFilters({ ...filters, developmentStatus: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-900/50 border border-gray-600 rounded-lg text-white"
                >
                  <option value="">All</option>
                  <option value="active">Active</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="completed">Completed</option>
                  <option value="deprecated">Deprecated</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Difficulty
                </label>
                <select
                  value={filters.difficulty || ''}
                  onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-900/50 border border-gray-600 rounded-lg text-white"
                >
                  <option value="">All Levels</option>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Open Source
                </label>
                <select
                  value={filters.isOpensource === undefined ? '' : filters.isOpensource.toString()}
                  onChange={(e) => setFilters({ 
                    ...filters, 
                    isOpensource: e.target.value === '' ? undefined : e.target.value === 'true' 
                  })}
                  className="w-full px-3 py-2 bg-gray-900/50 border border-gray-600 rounded-lg text-white"
                >
                  <option value="">All</option>
                  <option value="true">Open Source Only</option>
                  <option value="false">Closed Source Only</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Featured
                </label>
                <select
                  value={filters.isFeatured === undefined ? '' : filters.isFeatured.toString()}
                  onChange={(e) => setFilters({ 
                    ...filters, 
                    isFeatured: e.target.value === '' ? undefined : e.target.value === 'true' 
                  })}
                  className="w-full px-3 py-2 bg-gray-900/50 border border-gray-600 rounded-lg text-white"
                >
                  <option value="">All</option>
                  <option value="true">Featured Only</option>
                  <option value="false">Not Featured</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Tags
                </label>
                <input
                  type="text"
                  value={filters.tags || ''}
                  onChange={(e) => setFilters({ ...filters, tags: e.target.value })}
                  placeholder="Comma-separated tags"
                  className="w-full px-3 py-2 bg-gray-900/50 border border-gray-600 rounded-lg text-white placeholder-gray-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-4">
              <button
                onClick={() => setFilters({})}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
              >
                Clear Filters
              </button>
              <button
                onClick={fetchProjects}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
              >
                Apply Filters
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search Bar */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Search projects by name, title, or description..."
            className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
        <button
          onClick={handleSearch}
          className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
        >
          Search
        </button>
      </div>

      {/* Bulk Actions */}
      {selectedProjects.size > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-purple-600/20 border border-purple-500 rounded-lg p-4 flex items-center justify-between"
        >
          <span className="text-purple-300">
            {selectedProjects.size} project(s) selected
          </span>
          <div className="flex gap-3">
            <button
              onClick={handleBulkDelete}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
            >
              Delete Selected
            </button>
            <button
              onClick={() => setSelectedProjects(new Set())}
              className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            >
              Clear Selection
            </button>
          </div>
        </motion.div>
      )}

      {/* Projects Table */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-900/50 border-b border-gray-700">
              <tr>
                <th className="px-6 py-4 text-left">
                  <input
                    type="checkbox"
                    checked={selectedProjects.size === projects.length && projects.length > 0}
                    onChange={toggleSelectAll}
                    className="w-4 h-4 rounded border-gray-600 bg-gray-900 text-purple-600"
                  />
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Project
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Development
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Stats
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Features
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                    <div className="flex flex-col items-center gap-3">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
                      <span>Loading projects...</span>
                    </div>
                  </td>
                </tr>
              ) : projects.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                    No projects found
                  </td>
                </tr>
              ) : (
                projects.map((project) => (
                  <motion.tr
                    key={project.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-gray-800/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedProjects.has(project.id!)}
                        onChange={() => toggleProjectSelection(project.id!)}
                        className="w-4 h-4 rounded border-gray-600 bg-gray-900 text-purple-600"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                          <Package className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <div className="text-white font-medium">{project.title || project.name}</div>
                          <div className="text-gray-400 text-sm">{project.name}</div>
                          {project.summary && (
                            <div className="text-gray-500 text-xs mt-1 line-clamp-1">
                              {project.summary}
                            </div>
                          )}
                          <div className="flex items-center gap-3 mt-1">
                            {project.github_url && (
                              <a href={project.github_url} target="_blank" rel="noopener noreferrer">
                                <Github className="w-4 h-4 text-gray-500 hover:text-gray-300" />
                              </a>
                            )}
                            {project.website_url && (
                              <a href={project.website_url} target="_blank" rel="noopener noreferrer">
                                <Globe className="w-4 h-4 text-gray-500 hover:text-gray-300" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        {getStatusBadge(project.status as any)}
                        {getDifficultyBadge(project.difficulty)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {getDevelopmentStatusBadge(project.development_status)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1 text-xs">
                        <div className="flex items-center gap-2">
                          <Eye className="w-3 h-3 text-gray-500" />
                          <span className="text-gray-400">{project.view_count || 0} views</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Heart className="w-3 h-3 text-gray-500" />
                          <span className="text-gray-400">{project.like_count || 0} likes</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MessageSquare className="w-3 h-3 text-gray-500" />
                          <span className="text-gray-400">{project.comment_count || 0} comments</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {project.is_featured && (
                          <Star className="w-4 h-4 text-yellow-400" title="Featured" />
                        )}
                        {project.is_opensource && (
                          <Code className="w-4 h-4 text-green-400" title="Open Source" />
                        )}
                        {project.is_public ? (
                          <Eye className="w-4 h-4 text-blue-400" title="Public" />
                        ) : (
                          <EyeOff className="w-4 h-4 text-gray-400" title="Private" />
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleToggleFeatured(project)}
                          className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                          title={project.is_featured ? 'Unfeature' : 'Feature'}
                        >
                          <Star className={`w-4 h-4 ${project.is_featured ? 'text-yellow-400' : 'text-gray-400'}`} />
                        </button>
                        <button
                          onClick={() => handleTogglePublic(project)}
                          className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                          title={project.is_public ? 'Make Private' : 'Make Public'}
                        >
                          {project.is_public ? (
                            <EyeOff className="w-4 h-4 text-gray-400" />
                          ) : (
                            <Eye className="w-4 h-4 text-gray-400" />
                          )}
                        </button>
                        <button
                          onClick={() => window.open(`/projects/edit/${project.id}`, '_blank')}
                          className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4 text-gray-400" />
                        </button>
                        <button
                          onClick={() => handleDelete(project.id!)}
                          className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4 text-red-400" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 bg-gray-900/50 border-t border-gray-700 flex items-center justify-between">
            <div className="text-sm text-gray-400">
              Showing {(currentPage - 1) * perPage + 1} to {Math.min(currentPage * perPage, totalItems)} of {totalItems} projects
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="p-2 hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4 text-gray-400" />
              </button>
              
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const page = currentPage - 2 + i;
                if (page < 1 || page > totalPages) return null;
                return (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`px-3 py-1 rounded-lg transition-colors ${
                      page === currentPage
                        ? 'bg-purple-600 text-white'
                        : 'hover:bg-gray-700 text-gray-400'
                    }`}
                  >
                    {page}
                  </button>
                );
              }).filter(Boolean)}
              
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="p-2 hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}