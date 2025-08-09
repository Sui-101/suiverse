'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText, Plus, Edit, Trash2, Eye, Search, Filter,
  ChevronLeft, ChevronRight, RefreshCw, Check, X,
  Clock, User, Tag, Calendar, TrendingUp, AlertCircle,
  MoreVertical, Download, Upload, Copy, Globe, Lock,
  BookOpen, Heart, MessageCircle, BarChart, Link,
  Hash, Code, Zap, Star, Info, ExternalLink,
  PenTool, Users, Image as ImageIcon
} from 'lucide-react';
import { useToast } from '@/src/presentation/contexts/ToastContext';
import { articlesApi, categoriesApi } from '@/src/infrastructure/api/client';
import ImageUpload from '@/components/ImageUpload';
import type { 
  DtoArticleResponse, 
  DtoCategoryResponse,
  DtoArticleRequest,
  DtoArticleUpdateRequestV2,
  DtoArticleRequestTypeEnum,
  DtoArticleRequestDifficultyEnum,
  DtoArticleUpdateRequestV2DifficultyEnum
} from '@/src/infrastructure/api/generated/models';
import { V1ArticlesIdStatusPatchStatusEnum } from '@/src/infrastructure/api/generated/api/articles-api';

// Type definitions
interface ArticleFormData {
  // Basic Information
  title: string;
  slug: string;
  description: string;
  content: string;
  
  // Categorization
  type: DtoArticleRequestTypeEnum;
  difficulty: DtoArticleRequestDifficultyEnum | DtoArticleUpdateRequestV2DifficultyEnum;
  category_ids: number[];
  tags: string[];
  
  // Authors
  author_names: string[];
  
  // Links
  link: string;
  external_url: string;
  canonical_url: string;
  original_url: string;
  
  // SEO
  meta_title: string;
  meta_description: string;
  meta_keywords: string;
  
  // Images
  image_id?: number;
  thumbnail_image_id?: number;
  image_file?: File | null;
  image_preview?: string | null;
  
  // Publishing
  status: string;
  is_public: boolean;
  published_at: string;
}

interface ArticleFilters {
  status?: 'draft' | 'published' | 'archived';
  categories?: string;
  startDate?: string;
  endDate?: string;
  featured?: boolean;
  difficulty?: string;
  type?: string;
}

// Constants
const ITEMS_PER_PAGE = 10;
const DIFFICULTY_OPTIONS = [
  { value: 'beginner', label: 'Beginner', icon: '🟢' },
  { value: 'intermediate', label: 'Intermediate', icon: '🟡' },
  { value: 'advanced', label: 'Advanced', icon: '🔴' }
];

const TYPE_OPTIONS = [
  { value: 'external', label: 'External Article', icon: ExternalLink },
  { value: 'original', label: 'Original Content', icon: PenTool }
];

const STATUS_OPTIONS = [
  { value: 'draft', label: 'Draft', color: 'gray' },
  { value: 'published', label: 'Published', color: 'green' },
  { value: 'archived', label: 'Archived', color: 'yellow' },
  { value: 'rejected', label: 'Rejected', color: 'red' }
];

const DEFAULT_FORM_DATA: ArticleFormData = {
  title: '',
  slug: '',
  description: '',
  content: '',
  type: 'external' as DtoArticleRequestTypeEnum,
  difficulty: 'beginner' as DtoArticleRequestDifficultyEnum,
  category_ids: [],
  tags: [],
  author_names: [],
  link: '',
  external_url: '',
  canonical_url: '',
  original_url: '',
  meta_title: '',
  meta_description: '',
  meta_keywords: '',
  image_id: undefined,
  thumbnail_image_id: undefined,
  image_file: null,
  image_preview: null,
  status: 'draft',
  is_public: true,
  published_at: ''
};

export default function ArticleManager() {
  // State management
  const [articles, setArticles] = useState<DtoArticleResponse[]>([]);
  const [categories, setCategories] = useState<DtoCategoryResponse[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filters, setFilters] = useState<ArticleFilters>({});
  const [selectedArticles, setSelectedArticles] = useState<Set<number>>(new Set());
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);
  const [showDetailsModal, setShowDetailsModal] = useState<boolean>(false);
  const [editingArticle, setEditingArticle] = useState<DtoArticleResponse | null>(null);
  const [viewingArticle, setViewingArticle] = useState<DtoArticleResponse | null>(null);
  const [formData, setFormData] = useState<ArticleFormData>(DEFAULT_FORM_DATA);
  const [tagInput, setTagInput] = useState<string>('');
  const [authorInput, setAuthorInput] = useState<string>('');
  
  const { showSuccess, showError, showInfo } = useToast();

  // Fetch articles with proper error handling
  const fetchArticles = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const response = await articlesApi.v1ArticlesGet({
        page: currentPage,
        perPage: ITEMS_PER_PAGE,
        status: filters.status as any,
        categories: filters.categories,
        startDate: filters.startDate,
        endDate: filters.endDate,
        featured: filters.featured,
        includeDraft: true
      });

      if (response.data?.data) {
        setArticles(response.data.data);
        setTotalItems(response.data.meta?.total || 0);
        setTotalPages(response.data.meta?.total_pages || 1);
      }
    } catch (error) {
      console.error('Failed to fetch articles:', error);
      showError('Failed to load articles');
    } finally {
      setLoading(false);
    }
  }, [currentPage, filters, showError]);

  // Fetch categories
  const fetchCategories = useCallback(async (): Promise<void> => {
    try {
      const response = await categoriesApi.v1CategoriesArticlesGet();
      if (response.data?.data) {
        setCategories(response.data.data);
      } else if (response.data) {
        setCategories(response.data as any);
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  }, []);

  useEffect(() => {
    void fetchArticles();
    void fetchCategories();
  }, [fetchArticles, fetchCategories]);

  // Handle article deletion
  const handleDelete = useCallback(async (id: number): Promise<void> => {
    const confirmed = window.confirm('Are you sure you want to delete this article?');
    if (!confirmed) return;
    
    try {
      await articlesApi.v1ArticlesIdDelete({ id });
      showSuccess('Article deleted successfully');
      await fetchArticles();
    } catch (error) {
      console.error('Failed to delete article:', error);
      showError('Failed to delete article');
    }
  }, [showSuccess, showError, fetchArticles]);

  // Handle status change
  const handleStatusChange = useCallback(async (id: number, status: V1ArticlesIdStatusPatchStatusEnum): Promise<void> => {
    try {
      await articlesApi.v1ArticlesIdStatusPatch({ 
        id, 
        status,
        reason: status === V1ArticlesIdStatusPatchStatusEnum.Rejected ? 'Admin rejected' : undefined
      });
      showSuccess(`Article status updated to ${status}`);
      await fetchArticles();
    } catch (error) {
      console.error('Failed to update status:', error);
      showError('Failed to update article status');
    }
  }, [showSuccess, showError, fetchArticles]);

  // Handle feature article
  const handleFeatureArticle = useCallback(async (id: number): Promise<void> => {
    try {
      await articlesApi.v1ArticlesIdFeaturePut({ id });
      showSuccess('Article featured successfully');
      await fetchArticles();
    } catch (error) {
      console.error('Failed to feature article:', error);
      showError('Failed to feature article');
    }
  }, [showSuccess, showError, fetchArticles]);

  // Handle unfeature article
  const handleUnfeatureArticle = useCallback(async (id: number): Promise<void> => {
    try {
      await articlesApi.v1ArticlesIdFeatureDelete({ id });
      showSuccess('Article unfeatured successfully');
      await fetchArticles();
    } catch (error) {
      console.error('Failed to unfeature article:', error);
      showError('Failed to unfeature article');
    }
  }, [showSuccess, showError, fetchArticles]);

  // Open edit modal
  const handleEditClick = useCallback((article: DtoArticleResponse): void => {
    setEditingArticle(article);
    setFormData({
      title: article.title || '',
      slug: article.slug || '',
      description: article.description || '',
      content: article.content || '',
      type: (article.type as DtoArticleRequestTypeEnum) || 'external',
      difficulty: (article.difficulty as DtoArticleRequestDifficultyEnum) || 'beginner',
      category_ids: article.categories?.map(c => c.id).filter(Boolean) as number[] || [],
      tags: article.tags || [],
      author_names: article.authors?.map(a => a.username || a.name).filter(Boolean) as string[] || [],
      link: article.link || '',
      external_url: article.original_url || '',
      canonical_url: article.canonical_url || '',
      original_url: article.original_url || '',
      meta_title: article.meta_title || '',
      meta_description: article.meta_description || '',
      meta_keywords: article.meta_keywords || '',
      image_id: article.image?.id,
      thumbnail_image_id: article.image?.id,
      image_file: null,
      image_preview: article.image?.url || null,
      status: article.status || 'draft',
      is_public: article.is_public ?? true,
      published_at: article.published_at || ''
    });
    setShowEditModal(true);
  }, []);

  // Open details modal
  const handleViewDetails = useCallback((article: DtoArticleResponse): void => {
    setViewingArticle(article);
    setShowDetailsModal(true);
  }, []);

  // Handle form submission
  const handleSubmit = useCallback(async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    
    try {
      if (editingArticle?.id) {
        // Update existing article
        const updateRequest: DtoArticleUpdateRequestV2 = {
          title: formData.title,
          slug: formData.slug,
          description: formData.description,
          content: formData.content,
          difficulty: formData.difficulty as DtoArticleUpdateRequestV2DifficultyEnum,
          category_ids: formData.category_ids,
          tags: formData.tags,
          author_names: formData.author_names,
          link: formData.link,
          external_url: formData.external_url,
          meta_title: formData.meta_title,
          meta_description: formData.meta_description,
          meta_keywords: formData.meta_keywords,
          image_id: formData.image_id,
          thumbnail_image_id: formData.thumbnail_image_id
        };
        
        await articlesApi.v1ArticlesIdPut({
          id: editingArticle.id,
          request: updateRequest
        });
        showSuccess('Article updated successfully');
      } else {
        // Create new article
        const createRequest: DtoArticleRequest = {
          title: formData.title,
          type: formData.type,
          difficulty: formData.difficulty as DtoArticleRequestDifficultyEnum,
          category_ids: formData.category_ids,
          tags: formData.tags,
          author_names: formData.author_names,
          link: formData.link,
          description: formData.description,
          content: formData.content,
          image_id: formData.image_id
        };
        
        await articlesApi.v1ArticlesPost({ request: createRequest });
        showSuccess('Article created successfully');
      }
      
      setShowEditModal(false);
      setEditingArticle(null);
      setFormData(DEFAULT_FORM_DATA);
      await fetchArticles();
    } catch (error) {
      console.error('Failed to save article:', error);
      showError('Failed to save article');
    }
  }, [editingArticle, formData, showSuccess, showError, fetchArticles]);

  // Add tag
  const handleAddTag = useCallback((): void => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }));
      setTagInput('');
    }
  }, [tagInput, formData.tags]);

  // Remove tag
  const handleRemoveTag = useCallback((tag: string): void => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag)
    }));
  }, []);

  // Add author
  const handleAddAuthor = useCallback((): void => {
    if (authorInput.trim() && !formData.author_names.includes(authorInput.trim())) {
      setFormData(prev => ({
        ...prev,
        author_names: [...prev.author_names, authorInput.trim()]
      }));
      setAuthorInput('');
    }
  }, [authorInput, formData.author_names]);

  // Remove author
  const handleRemoveAuthor = useCallback((author: string): void => {
    setFormData(prev => ({
      ...prev,
      author_names: prev.author_names.filter(a => a !== author)
    }));
  }, []);

  // Generate slug from title
  const generateSlug = useCallback((): void => {
    const slug = formData.title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
    setFormData(prev => ({ ...prev, slug }));
  }, [formData.title]);

  // Format date for display
  const formatDate = (dateString?: string): string => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get status color
  const getStatusColor = (status?: string): string => {
    const option = STATUS_OPTIONS.find(s => s.value === status);
    return option?.color || 'gray';
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <FileText className="w-7 h-7 text-pink-400" />
              Article Management
            </h2>
            <p className="text-gray-400 mt-1">Manage articles with all available fields</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setEditingArticle(null);
                setFormData(DEFAULT_FORM_DATA);
                setShowEditModal(true);
              }}
              className="px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg transition-colors flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              New Article
            </button>
            <button
              onClick={fetchArticles}
              className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
              disabled={loading}
            >
              <RefreshCw className={`w-5 h-5 text-gray-400 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-pink-500"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors flex items-center gap-2"
          >
            <Filter className="w-5 h-5" />
            Filters {Object.keys(filters).length > 0 && `(${Object.keys(filters).length})`}
          </button>
        </div>

        {/* Filters Panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 p-4 bg-gray-700/30 rounded-lg">
                <select
                  value={filters.status || ''}
                  onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value as any || undefined }))}
                  className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                >
                  <option value="">All Status</option>
                  {STATUS_OPTIONS.map(status => (
                    <option key={status.value} value={status.value}>{status.label}</option>
                  ))}
                </select>
                
                <select
                  value={filters.difficulty || ''}
                  onChange={(e) => setFilters(prev => ({ ...prev, difficulty: e.target.value || undefined }))}
                  className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                >
                  <option value="">All Difficulties</option>
                  {DIFFICULTY_OPTIONS.map(diff => (
                    <option key={diff.value} value={diff.value}>{diff.label}</option>
                  ))}
                </select>
                
                <select
                  value={filters.type || ''}
                  onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value || undefined }))}
                  className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                >
                  <option value="">All Types</option>
                  {TYPE_OPTIONS.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
                
                <label className="flex items-center gap-2 text-white">
                  <input
                    type="checkbox"
                    checked={filters.featured || false}
                    onChange={(e) => setFilters(prev => ({ ...prev, featured: e.target.checked || undefined }))}
                    className="rounded text-pink-500 focus:ring-pink-500"
                  />
                  Featured Only
                </label>
                
                <button
                  onClick={() => setFilters({})}
                  className="px-3 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Statistics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Articles</p>
              <p className="text-2xl font-bold text-white">{totalItems}</p>
            </div>
            <FileText className="w-8 h-8 text-pink-400/20" />
          </div>
        </div>
        
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Published</p>
              <p className="text-2xl font-bold text-green-400">
                {articles.filter(a => a.status === 'published').length}
              </p>
            </div>
            <Check className="w-8 h-8 text-green-400/20" />
          </div>
        </div>
        
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Featured</p>
              <p className="text-2xl font-bold text-yellow-400">
                {articles.filter(a => a.is_featured).length}
              </p>
            </div>
            <Star className="w-8 h-8 text-yellow-400/20" />
          </div>
        </div>
        
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Views</p>
              <p className="text-2xl font-bold text-blue-400">
                {articles.reduce((sum, a) => sum + (a.view_count || 0), 0).toLocaleString()}
              </p>
            </div>
            <Eye className="w-8 h-8 text-blue-400/20" />
          </div>
        </div>
      </div>

      {/* Articles Table */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-900/50 border-b border-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Article
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Authors
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Categories
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Metrics
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <RefreshCw className="w-8 h-8 text-pink-400 animate-spin mx-auto mb-2" />
                    <p className="text-gray-400">Loading articles...</p>
                  </td>
                </tr>
              ) : articles.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <FileText className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-400">No articles found</p>
                  </td>
                </tr>
              ) : (
                articles.map((article) => (
                  <tr key={article.id} className="hover:bg-gray-700/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-start gap-3">
                        {article.image?.url && (
                          <img 
                            src={article.image.url} 
                            alt={article.title}
                            className="w-12 h-12 rounded object-cover"
                          />
                        )}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-white font-medium line-clamp-1">
                              {article.title || 'Untitled'}
                            </h3>
                            {article.is_featured && (
                              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                            )}
                            {article.is_public ? (
                              <Globe className="w-4 h-4 text-green-400" />
                            ) : (
                              <Lock className="w-4 h-4 text-gray-400" />
                            )}
                          </div>
                          <p className="text-sm text-gray-400 line-clamp-1">
                            {article.description || 'No description'}
                          </p>
                          <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                            <span className="flex items-center gap-1">
                              <Hash className="w-3 h-3" />
                              {article.slug || 'no-slug'}
                            </span>
                            <span>
                              {DIFFICULTY_OPTIONS.find(d => d.value === article.difficulty)?.icon} {article.difficulty}
                            </span>
                            <span>
                              {article.type === 'original' ? '✍️' : '🔗'} {article.type}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        {article.author_name && (
                          <p className="text-sm text-white">{article.author_name}</p>
                        )}
                        {article.authors && article.authors.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {article.authors.map((author, idx) => (
                              <span key={idx} className="px-2 py-0.5 bg-gray-700 rounded text-xs text-gray-300">
                                @{author.username || author.name}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </td>
                    
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {article.categories?.map((cat) => (
                          <span key={cat.id} className="px-2 py-0.5 bg-blue-500/20 text-blue-400 rounded text-xs">
                            {cat.name}
                          </span>
                        ))}
                      </div>
                    </td>
                    
                    <td className="px-6 py-4">
                      <div className="space-y-1 text-sm">
                        <div className="flex items-center gap-2 text-gray-400">
                          <Eye className="w-4 h-4" />
                          <span>{article.view_count?.toLocaleString() || 0}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-400">
                          <Heart className="w-4 h-4" />
                          <span>{article.like_count || 0}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-400">
                          <MessageCircle className="w-4 h-4" />
                          <span>{article.comment_count || 0}</span>
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium
                        ${getStatusColor(article.status) === 'green' ? 'bg-green-500/20 text-green-400' :
                          getStatusColor(article.status) === 'yellow' ? 'bg-yellow-500/20 text-yellow-400' :
                          getStatusColor(article.status) === 'red' ? 'bg-red-500/20 text-red-400' :
                          'bg-gray-500/20 text-gray-400'}
                      `}>
                        {article.status || 'draft'}
                      </span>
                    </td>
                    
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleViewDetails(article)}
                          className="p-1 hover:bg-gray-700 rounded transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4 text-gray-400" />
                        </button>
                        <button
                          onClick={() => handleEditClick(article)}
                          className="p-1 hover:bg-gray-700 rounded transition-colors"
                          title="Edit Article"
                        >
                          <Edit className="w-4 h-4 text-pink-400" />
                        </button>
                        {article.is_featured ? (
                          <button
                            onClick={() => article.id && handleUnfeatureArticle(article.id)}
                            className="p-1 hover:bg-gray-700 rounded transition-colors"
                            title="Unfeature Article"
                          >
                            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                          </button>
                        ) : (
                          <button
                            onClick={() => article.id && handleFeatureArticle(article.id)}
                            className="p-1 hover:bg-gray-700 rounded transition-colors"
                            title="Feature Article"
                          >
                            <Star className="w-4 h-4 text-gray-400 hover:text-yellow-400" />
                          </button>
                        )}
                        <select
                          value={article.status || 'draft'}
                          onChange={(e) => article.id && handleStatusChange(article.id, e.target.value as V1ArticlesIdStatusPatchStatusEnum)}
                          className="px-2 py-1 bg-gray-700 border border-gray-600 rounded text-xs text-white"
                          title="Change Status"
                        >
                          <option value={V1ArticlesIdStatusPatchStatusEnum.Draft}>Draft</option>
                          <option value={V1ArticlesIdStatusPatchStatusEnum.Pending}>Pending</option>
                          <option value={V1ArticlesIdStatusPatchStatusEnum.Published}>Published</option>
                          <option value={V1ArticlesIdStatusPatchStatusEnum.Rejected}>Rejected</option>
                          <option value={V1ArticlesIdStatusPatchStatusEnum.Archived}>Archived</option>
                        </select>
                        <button
                          onClick={() => article.id && handleDelete(article.id)}
                          className="p-1 hover:bg-gray-700 rounded transition-colors"
                          title="Delete Article"
                        >
                          <Trash2 className="w-4 h-4 text-red-400" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-700 flex items-center justify-between">
            <div className="text-sm text-gray-400">
              Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, totalItems)} of {totalItems} articles
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="p-2 hover:bg-gray-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-5 h-5 text-gray-400" />
              </button>
              <span className="px-3 py-1 text-sm text-white">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="p-2 hover:bg-gray-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Edit/Create Modal */}
      <AnimatePresence>
        {showEditModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowEditModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gray-800 rounded-xl max-w-6xl w-full max-h-[90vh] overflow-hidden border border-gray-700"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="px-6 py-4 border-b border-gray-700 flex items-center justify-between">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <FileText className="w-6 h-6 text-pink-400" />
                  {editingArticle ? 'Edit Article' : 'Create New Article'}
                </h3>
                <button
                  onClick={() => setShowEditModal(false)}
                  className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              {/* Modal Content */}
              <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[calc(90vh-120px)] overflow-y-auto">
                {/* Basic Information */}
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-white flex items-center gap-2">
                    <Info className="w-5 h-5 text-pink-400" />
                    Basic Information
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-300">
                        Title <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.title}
                        onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-pink-500"
                        placeholder="Enter article title"
                        required
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-300">
                        Slug
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={formData.slug}
                          onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                          className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-pink-500"
                          placeholder="article-slug"
                        />
                        <button
                          type="button"
                          onClick={generateSlug}
                          className="px-3 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition-colors"
                        >
                          Generate
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-300">
                      Description
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-pink-500"
                      placeholder="Brief description of the article"
                      rows={3}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-300">
                      Content
                    </label>
                    <textarea
                      value={formData.content}
                      onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-pink-500 font-mono text-sm"
                      placeholder="Article content (Markdown supported)"
                      rows={10}
                    />
                  </div>
                </div>

                {/* Categorization */}
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-white flex items-center gap-2">
                    <Tag className="w-5 h-5 text-pink-400" />
                    Categorization
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-300">
                        Type <span className="text-red-400">*</span>
                      </label>
                      <select
                        value={formData.type}
                        onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as DtoArticleRequestTypeEnum }))}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-pink-500"
                        required
                      >
                        {TYPE_OPTIONS.map(type => (
                          <option key={type.value} value={type.value}>{type.label}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-300">
                        Difficulty
                      </label>
                      <select
                        value={formData.difficulty}
                        onChange={(e) => setFormData(prev => ({ ...prev, difficulty: e.target.value as any }))}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-pink-500"
                      >
                        {DIFFICULTY_OPTIONS.map(diff => (
                          <option key={diff.value} value={diff.value}>
                            {diff.icon} {diff.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-300">
                        Status
                      </label>
                      <select
                        value={formData.status}
                        onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-pink-500"
                      >
                        {STATUS_OPTIONS.map(status => (
                          <option key={status.value} value={status.value}>{status.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-300">
                      Categories
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {categories.map(cat => (
                        <label key={cat.id} className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={formData.category_ids.includes(cat.id!)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setFormData(prev => ({
                                  ...prev,
                                  category_ids: [...prev.category_ids, cat.id!]
                                }));
                              } else {
                                setFormData(prev => ({
                                  ...prev,
                                  category_ids: prev.category_ids.filter(id => id !== cat.id)
                                }));
                              }
                            }}
                            className="rounded text-pink-500 focus:ring-pink-500"
                          />
                          <span className="text-sm text-gray-300">{cat.name}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-300">
                      Tags
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                        className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-pink-500"
                        placeholder="Add tags..."
                      />
                      <button
                        type="button"
                        onClick={handleAddTag}
                        className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition-colors"
                      >
                        Add
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {formData.tags.map(tag => (
                        <span key={tag} className="px-3 py-1 bg-gray-700 rounded-lg text-sm text-gray-300 flex items-center gap-2">
                          {tag}
                          <button
                            type="button"
                            onClick={() => handleRemoveTag(tag)}
                            className="text-gray-400 hover:text-red-400"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Authors */}
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-white flex items-center gap-2">
                    <Users className="w-5 h-5 text-pink-400" />
                    Authors
                  </h4>
                  
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-300">
                      Author Names (Twitter usernames)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={authorInput}
                        onChange={(e) => setAuthorInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddAuthor())}
                        className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-pink-500"
                        placeholder="@username"
                      />
                      <button
                        type="button"
                        onClick={handleAddAuthor}
                        className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition-colors"
                      >
                        Add
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {formData.author_names.map(author => (
                        <span key={author} className="px-3 py-1 bg-gray-700 rounded-lg text-sm text-gray-300 flex items-center gap-2">
                          @{author}
                          <button
                            type="button"
                            onClick={() => handleRemoveAuthor(author)}
                            className="text-gray-400 hover:text-red-400"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Links */}
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-white flex items-center gap-2">
                    <Link className="w-5 h-5 text-pink-400" />
                    Links
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-300">
                        Article Link
                      </label>
                      <input
                        type="url"
                        value={formData.link}
                        onChange={(e) => setFormData(prev => ({ ...prev, link: e.target.value }))}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-pink-500"
                        placeholder="https://example.com/article"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-300">
                        External URL
                      </label>
                      <input
                        type="url"
                        value={formData.external_url}
                        onChange={(e) => setFormData(prev => ({ ...prev, external_url: e.target.value }))}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-pink-500"
                        placeholder="https://external-site.com"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-300">
                        Canonical URL
                      </label>
                      <input
                        type="url"
                        value={formData.canonical_url}
                        onChange={(e) => setFormData(prev => ({ ...prev, canonical_url: e.target.value }))}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-pink-500"
                        placeholder="https://canonical-url.com"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-300">
                        Original URL
                      </label>
                      <input
                        type="url"
                        value={formData.original_url}
                        onChange={(e) => setFormData(prev => ({ ...prev, original_url: e.target.value }))}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-pink-500"
                        placeholder="https://original-source.com"
                      />
                    </div>
                  </div>
                </div>

                {/* SEO */}
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-white flex items-center gap-2">
                    <Code className="w-5 h-5 text-pink-400" />
                    SEO Metadata
                  </h4>
                  
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-300">
                        Meta Title
                      </label>
                      <input
                        type="text"
                        value={formData.meta_title}
                        onChange={(e) => setFormData(prev => ({ ...prev, meta_title: e.target.value }))}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-pink-500"
                        placeholder="SEO optimized title"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-300">
                        Meta Description
                      </label>
                      <textarea
                        value={formData.meta_description}
                        onChange={(e) => setFormData(prev => ({ ...prev, meta_description: e.target.value }))}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-pink-500"
                        placeholder="SEO meta description"
                        rows={2}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-300">
                        Meta Keywords
                      </label>
                      <input
                        type="text"
                        value={formData.meta_keywords}
                        onChange={(e) => setFormData(prev => ({ ...prev, meta_keywords: e.target.value }))}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-pink-500"
                        placeholder="keyword1, keyword2, keyword3"
                      />
                    </div>
                  </div>
                </div>

                {/* Images */}
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-white flex items-center gap-2">
                    <ImageIcon className="w-5 h-5 text-pink-400" />
                    Images
                  </h4>
                  
                  <ImageUpload
                    imagePreview={formData.image_preview}
                    imageId={formData.image_id?.toString()}
                    onFileChange={(file, preview, id) => {
                      setFormData(prev => ({
                        ...prev,
                        image_file: file,
                        image_preview: preview,
                        image_id: id ? parseInt(id) : undefined,
                        thumbnail_image_id: id ? parseInt(id) : undefined
                      }));
                    }}
                  />
                </div>

                {/* Publishing Options */}
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-white flex items-center gap-2">
                    <Globe className="w-5 h-5 text-pink-400" />
                    Publishing Options
                  </h4>
                  
                  <div className="flex flex-wrap gap-4">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={formData.is_public}
                        onChange={(e) => setFormData(prev => ({ ...prev, is_public: e.target.checked }))}
                        className="rounded text-pink-500 focus:ring-pink-500"
                      />
                      <span className="text-sm text-gray-300">Public Article</span>
                    </label>
                  </div>
                </div>
              </form>

              {/* Modal Footer */}
              <div className="px-6 py-4 border-t border-gray-700 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  onClick={handleSubmit}
                  className="px-6 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg transition-colors flex items-center gap-2"
                >
                  <Check className="w-5 h-5" />
                  {editingArticle ? 'Update Article' : 'Create Article'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Article Details Modal */}
      <AnimatePresence>
        {showDetailsModal && viewingArticle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowDetailsModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gray-800 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden border border-gray-700"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="px-6 py-4 border-b border-gray-700 flex items-center justify-between">
                <h3 className="text-xl font-bold text-white">Article Details</h3>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-6 space-y-6 max-h-[calc(90vh-80px)] overflow-y-auto">
                {/* Title and Basic Info */}
                <div className="space-y-3">
                  <h2 className="text-2xl font-bold text-white">{viewingArticle.title}</h2>
                  <div className="flex flex-wrap gap-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium
                      ${getStatusColor(viewingArticle.status) === 'green' ? 'bg-green-500/20 text-green-400' :
                        getStatusColor(viewingArticle.status) === 'yellow' ? 'bg-yellow-500/20 text-yellow-400' :
                        getStatusColor(viewingArticle.status) === 'red' ? 'bg-red-500/20 text-red-400' :
                        'bg-gray-500/20 text-gray-400'}
                    `}>
                      {viewingArticle.status || 'draft'}
                    </span>
                    {viewingArticle.is_featured && (
                      <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded text-xs">Featured</span>
                    )}
                    {viewingArticle.is_public ? (
                      <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs">Public</span>
                    ) : (
                      <span className="px-2 py-1 bg-gray-500/20 text-gray-400 rounded text-xs">Private</span>
                    )}
                    <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded text-xs">
                      {viewingArticle.difficulty}
                    </span>
                    <span className="px-2 py-1 bg-purple-500/20 text-purple-400 rounded text-xs">
                      {viewingArticle.type}
                    </span>
                  </div>
                </div>

                {/* All Article Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-medium text-gray-400 mb-1">ID</h4>
                      <p className="text-white">{viewingArticle.id}</p>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-gray-400 mb-1">Slug</h4>
                      <p className="text-white font-mono text-sm">{viewingArticle.slug || 'N/A'}</p>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-gray-400 mb-1">Description</h4>
                      <p className="text-white">{viewingArticle.description || 'N/A'}</p>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-gray-400 mb-1">Author Name</h4>
                      <p className="text-white">{viewingArticle.author_name || 'N/A'}</p>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-gray-400 mb-1">Authors</h4>
                      {viewingArticle.authors && viewingArticle.authors.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {viewingArticle.authors.map((author, idx) => (
                            <span key={idx} className="px-2 py-0.5 bg-gray-700 rounded text-xs text-gray-300">
                              @{author.username || author.name}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-gray-400">No authors</p>
                      )}
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-gray-400 mb-1">Co-Authors</h4>
                      {viewingArticle.co_authors && viewingArticle.co_authors.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {viewingArticle.co_authors.map((author, idx) => (
                            <span key={idx} className="px-2 py-0.5 bg-gray-700 rounded text-xs text-gray-300">
                              {author}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-gray-400">No co-authors</p>
                      )}
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-gray-400 mb-1">Categories</h4>
                      {viewingArticle.categories && viewingArticle.categories.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {viewingArticle.categories.map((cat) => (
                            <span key={cat.id} className="px-2 py-0.5 bg-blue-500/20 text-blue-400 rounded text-xs">
                              {cat.name}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-gray-400">No categories</p>
                      )}
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-gray-400 mb-1">Tags</h4>
                      {viewingArticle.tags && viewingArticle.tags.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {viewingArticle.tags.map((tag, idx) => (
                            <span key={idx} className="px-2 py-0.5 bg-gray-700 rounded text-xs text-gray-300">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-gray-400">No tags</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-medium text-gray-400 mb-1">Metrics</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-300">Views:</span>
                          <span className="text-white">{viewingArticle.view_count?.toLocaleString() || 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-300">Likes:</span>
                          <span className="text-white">{viewingArticle.like_count || 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-300">Comments:</span>
                          <span className="text-white">{viewingArticle.comment_count || 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-300">Bookmarks:</span>
                          <span className="text-white">{viewingArticle.bookmark_count || 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-300">Reading Time:</span>
                          <span className="text-white">{viewingArticle.reading_time || 0} min</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-300">Word Count:</span>
                          <span className="text-white">{viewingArticle.word_count || 0}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-gray-400 mb-1">Links</h4>
                      <div className="space-y-2">
                        {viewingArticle.link && (
                          <div>
                            <span className="text-gray-300">Article:</span>
                            <a href={viewingArticle.link} target="_blank" rel="noopener noreferrer" 
                               className="text-blue-400 hover:underline ml-2 text-sm">
                              {viewingArticle.link}
                            </a>
                          </div>
                        )}
                        {viewingArticle.canonical_url && (
                          <div>
                            <span className="text-gray-300">Canonical:</span>
                            <a href={viewingArticle.canonical_url} target="_blank" rel="noopener noreferrer"
                               className="text-blue-400 hover:underline ml-2 text-sm">
                              {viewingArticle.canonical_url}
                            </a>
                          </div>
                        )}
                        {viewingArticle.original_url && (
                          <div>
                            <span className="text-gray-300">Original:</span>
                            <a href={viewingArticle.original_url} target="_blank" rel="noopener noreferrer"
                               className="text-blue-400 hover:underline ml-2 text-sm">
                              {viewingArticle.original_url}
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-gray-400 mb-1">SEO Metadata</h4>
                      <div className="space-y-2">
                        <div>
                          <span className="text-gray-300">Meta Title:</span>
                          <p className="text-white text-sm">{viewingArticle.meta_title || 'N/A'}</p>
                        </div>
                        <div>
                          <span className="text-gray-300">Meta Description:</span>
                          <p className="text-white text-sm">{viewingArticle.meta_description || 'N/A'}</p>
                        </div>
                        <div>
                          <span className="text-gray-300">Meta Keywords:</span>
                          <p className="text-white text-sm">{viewingArticle.meta_keywords || 'N/A'}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-gray-400 mb-1">Timestamps</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-300">Created:</span>
                          <span className="text-white text-sm">{formatDate(viewingArticle.created_at)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-300">Updated:</span>
                          <span className="text-white text-sm">{formatDate(viewingArticle.updated_at)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-300">Published:</span>
                          <span className="text-white text-sm">{formatDate(viewingArticle.published_at)}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-gray-400 mb-1">Additional Info</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-300">External ID:</span>
                          <span className="text-white text-sm">{viewingArticle.external_id || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-300">Source Name:</span>
                          <span className="text-white text-sm">{viewingArticle.source_name || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-300">Content Type:</span>
                          <span className="text-white text-sm">{viewingArticle.content_type || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-300">Has Liked:</span>
                          <span className="text-white text-sm">{viewingArticle.has_liked ? 'Yes' : 'No'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-300">Has Bookmarked:</span>
                          <span className="text-white text-sm">{viewingArticle.has_bookmarked ? 'Yes' : 'No'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Content Preview */}
                {viewingArticle.content && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-400 mb-2">Content Preview</h4>
                    <div className="bg-gray-900/50 rounded-lg p-4">
                      <pre className="text-white whitespace-pre-wrap font-mono text-sm">
                        {viewingArticle.content.substring(0, 500)}
                        {viewingArticle.content.length > 500 && '...'}
                      </pre>
                    </div>
                  </div>
                )}
                
                {/* Image */}
                {viewingArticle.image?.url && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-400 mb-2">Featured Image</h4>
                    <img 
                      src={viewingArticle.image.url}
                      alt={viewingArticle.title}
                      className="w-full max-h-64 object-cover rounded-lg"
                    />
                  </div>
                )}
                
                {/* Registrar Info */}
                {viewingArticle.registrar && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-400 mb-2">Registered By</h4>
                    <div className="flex items-center gap-3 p-3 bg-gray-900/50 rounded-lg">
                      {viewingArticle.registrar.avatar_url && (
                        <img 
                          src={viewingArticle.registrar.avatar_url}
                          alt={viewingArticle.registrar.name}
                          className="w-10 h-10 rounded-full"
                        />
                      )}
                      <div>
                        <p className="text-white font-medium">{viewingArticle.registrar.name}</p>
                        <p className="text-sm text-gray-400">@{viewingArticle.registrar.username}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}