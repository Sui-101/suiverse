'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import {
  Search,
  Loader2,
  CheckCircle,
  XCircle,
  Eye,
  Calendar,
  User,
  Building,
  Tag,
  Heart,
  Globe,
  Clock,
  Lock,
  Archive,
  FileText,
  Download,
  BarChart3,
  AlertTriangle,
  ExternalLink,
  Filter,
  SortAsc,
  SortDesc,
} from 'lucide-react';
import { clientRequest } from '@/lib/clientApi';
import { toast } from '@/components/toast';
import type {
  ApiArticle,
  ArticleListApiResponse,
  ArticleStatus,
} from '@/types/article';

type FilterType = 'all' | 'draft' | 'published' | 'private';
type SortField = 'created_at' | 'title' | 'heart' | 'view_count';
type SortDirection = 'asc' | 'desc';

interface ArticleStats {
  total: number;
  published: number;
  draft: number;
  private: number;
  totalViews: number;
  totalLikes: number;
}

export default function ArticleManager() {
  // State
  const [articles, setArticles] = useState<ApiArticle[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>('all');
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [sortField, setSortField] = useState<SortField>('created_at');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [selectedArticles, setSelectedArticles] = useState<Set<number>>(new Set());
  const [showBulkActions, setShowBulkActions] = useState(false);

  const searchTimer = useRef<NodeJS.Timeout | null>(null);
  const abortController = useRef<AbortController | null>(null);

  // Debounced search
  useEffect(() => {
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      setSearch(searchInput.trim());
    }, 300);
    return () => {
      if (searchTimer.current) clearTimeout(searchTimer.current);
    };
  }, [searchInput]);

  // Fetch articles
  const fetchArticles = useCallback(async () => {
    // Cancel previous request
    if (abortController.current) {
      abortController.current.abort();
    }
    
    abortController.current = new AbortController();
    setLoading(true);
    setError(null);

    try {
      let url = '/api/article/list?idx=1&size=100';
      if (filter === 'draft') {
        url = '/api/article/list/status?idx=1&size=50&status=1';
      }
      
      const res = await clientRequest<ArticleListApiResponse>(url, {
        signal: abortController.current.signal,
      });
      
      let filteredArticles = res.items || [];

      // Filter by status if not 'all' or 'draft'
      if (filter !== 'all' && filter !== 'draft') {
        const statusMap: Record<FilterType, ArticleStatus> = { 
          published: 0, 
          private: 2,
          all: 0, // fallback
          draft: 1 // fallback
        };
        filteredArticles = filteredArticles.filter(article => 
          article.status === statusMap[filter]
        );
      }

      setArticles(filteredArticles);
    } catch (e: any) {
      if (e.name !== 'AbortError') {
        setError(e.message || 'Failed to load articles');
        toast.error('Fetch Failed', e.message || 'Failed to load articles');
      }
    } finally {
      setLoading(false);
    }
  }, [filter]);

  // Load articles when filter changes
  useEffect(() => {
    fetchArticles();
    return () => {
      if (abortController.current) {
        abortController.current.abort();
      }
    };
  }, [fetchArticles]);

  // Update article status
  const updateArticleStatus = async (articleId: number, status: ArticleStatus) => {
    setUpdatingId(articleId);
    try {
      await clientRequest(`/api/article/${articleId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      // Update local state optimistically
      setArticles(prev => 
        prev.map(article => 
          article.article_id === articleId 
            ? { ...article, status }
            : article
        ).filter(article => {
          // Remove from current view if it no longer matches the filter
          if (filter === 'draft' && status !== 1) return false;
          if (filter === 'published' && status !== 0) return false;
          if (filter === 'private' && status !== 2) return false;
          return true;
        })
      );

      // Clear selection if article was selected
      setSelectedArticles(prev => {
        const newSet = new Set(prev);
        newSet.delete(articleId);
        return newSet;
      });

      const statusText = status === 0 ? 'published' : status === 2 ? 'archived' : 'drafted';
      toast.success('Success', `Article has been ${statusText} successfully`);
    } catch (e: any) {
      toast.error('Update Failed', e.message || 'Failed to update article');
    } finally {
      setUpdatingId(null);
    }
  };

  // Bulk actions
  const handleBulkAction = async (action: ArticleStatus) => {
    if (selectedArticles.size === 0) return;

    const actionText = action === 0 ? 'publish' : action === 2 ? 'archive' : 'draft';
    const confirmMessage = `Are you sure you want to ${actionText} ${selectedArticles.size} article(s)?`;
    
    if (!confirm(confirmMessage)) return;

    setLoading(true);
    const promises = Array.from(selectedArticles).map(id => 
      updateArticleStatus(id, action)
    );

    try {
      await Promise.all(promises);
      setSelectedArticles(new Set());
      setShowBulkActions(false);
      toast.success('Bulk Action Completed', `${selectedArticles.size} articles updated successfully`);
    } catch (e: any) {
      toast.error('Bulk Action Failed', 'Some articles could not be updated');
    } finally {
      setLoading(false);
    }
  };

  // Get status info for display
  const getStatusInfo = (status: ArticleStatus) => {
    switch (status) {
      case 0:
        return { 
          label: 'Published', 
          icon: Globe,
          color: 'bg-green-100 text-green-800',
          iconColor: 'text-green-600'
        };
      case 1:
        return { 
          label: 'Draft', 
          icon: Clock, 
          color: 'bg-yellow-100 text-yellow-800',
          iconColor: 'text-yellow-600'
        };
      case 2:
        return { 
          label: 'Private', 
          icon: Lock, 
          color: 'bg-red-100 text-red-800',
          iconColor: 'text-red-600'
        };
      default:
        return { 
          label: 'Unknown', 
          icon: FileText, 
          color: 'bg-gray-100 text-gray-800',
          iconColor: 'text-gray-600'
        };
    }
  };

  // Sort articles
  const sortArticles = (articles: ApiArticle[]) => {
    return [...articles].sort((a, b) => {
      let aValue: any = a[sortField];
      let bValue: any = b[sortField];

      // Handle different field types
      if (sortField === 'created_at') {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      } else if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (sortDirection === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
  };

  // Filter and sort articles
  const processedArticles = (() => {
    let filtered = articles;

    // Apply search filter
    if (search) {
      const s = search.toLowerCase();
      filtered = filtered.filter(article =>
        article.title.toLowerCase().includes(s) ||
        article.registrar.display_name.toLowerCase().includes(s) ||
        article.registrar.username.toLowerCase().includes(s) ||
        article.org?.name?.toLowerCase().includes(s)
      );
    }

    // Sort articles
    return sortArticles(filtered);
  })();

  // Calculate stats
  const stats: ArticleStats = {
    total: articles.length,
    published: articles.filter(a => a.status === 0).length,
    draft: articles.filter(a => a.status === 1).length,
    private: articles.filter(a => a.status === 2).length,
    totalViews: articles.reduce((sum, a) => sum + (a.view_count || 0), 0),
    totalLikes: articles.reduce((sum, a) => sum + (a.heart || 0), 0),
  };

  // Handle sort change
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  // Handle select all
  const handleSelectAll = () => {
    if (selectedArticles.size === processedArticles.length) {
      setSelectedArticles(new Set());
    } else {
      setSelectedArticles(new Set(processedArticles.map(a => a.article_id)));
    }
  };

  // Handle individual selection
  const handleSelectArticle = (articleId: number) => {
    setSelectedArticles(prev => {
      const newSet = new Set(prev);
      if (newSet.has(articleId)) {
        newSet.delete(articleId);
      } else {
        newSet.add(articleId);
      }
      return newSet;
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
            <h2 className="text-2xl font-bold text-white">Article Management</h2>
            <p className="text-gray-300">Review and manage article submissions</p>
        </div>
        <div className="flex gap-2">
          <button className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all">
            <Download className="h-4 w-4" />
            Export
          </button>
          <button className="inline-flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg text-sm font-medium hover:from-blue-700 hover:to-indigo-700 transition-all">
            <BarChart3 className="h-4 w-4" />
            Analytics
          </button>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            <div>
              <h3 className="text-sm font-medium text-red-800">Error loading articles</h3>
              <p className="text-sm text-red-600 mt-1">{error}</p>
            </div>
            <button 
              onClick={fetchArticles}
              className="ml-auto px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Articles</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <div className="p-2 bg-blue-100 rounded-lg">
              <FileText className="h-5 w-5 text-blue-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Published</p>
              <p className="text-2xl font-bold text-green-600">{stats.published}</p>
            </div>
            <div className="p-2 bg-green-100 rounded-lg">
              <Globe className="h-5 w-5 text-green-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.draft}</p>
            </div>
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Clock className="h-5 w-5 text-yellow-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Private</p>
              <p className="text-2xl font-bold text-red-600">{stats.private}</p>
            </div>
            <div className="p-2 bg-red-100 rounded-lg">
              <Lock className="h-5 w-5 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {[
            { key: 'all' as FilterType, label: 'All Articles', count: stats.total },
            { key: 'draft' as FilterType, label: 'Pending Review', count: stats.draft },
            { key: 'published' as FilterType, label: 'Published', count: stats.published },
            { key: 'private' as FilterType, label: 'Private', count: stats.private },
          ].map(({ key, label, count }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              disabled={loading}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all disabled:opacity-50 ${
                filter === key
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
              }`}
            >
              {label} ({count})
            </button>
          ))}
        </div>
        
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search articles..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-64 pl-10 pr-4 py-2 border border-gray-200 rounded-lg bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>
          
          {selectedArticles.size > 0 && (
            <button
              onClick={() => setShowBulkActions(!showBulkActions)}
              className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-all"
            >
              Actions ({selectedArticles.size})
            </button>
          )}
        </div>
      </div>

      {/* Bulk Actions */}
      {showBulkActions && selectedArticles.size > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-blue-800">
              {selectedArticles.size} article(s) selected
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => handleBulkAction(0)}
                className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700 transition-colors"
              >
                Publish All
              </button>
              <button
                onClick={() => handleBulkAction(2)}
                className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 transition-colors"
              >
                Archive All
              </button>
              <button
                onClick={() => setSelectedArticles(new Set())}
                className="px-3 py-1 bg-gray-500 text-white rounded text-sm hover:bg-gray-600 transition-colors"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Articles List */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
        {/* Table Header */}
        <div className="bg-gray-50 border-b border-gray-200 px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={processedArticles.length > 0 && selectedArticles.size === processedArticles.length}
                  onChange={handleSelectAll}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">Select All</span>
              </label>
              
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <span>Sort by:</span>
                <button
                  onClick={() => handleSort('created_at')}
                  className={`flex items-center gap-1 px-2 py-1 rounded hover:bg-gray-100 ${
                    sortField === 'created_at' ? 'text-blue-600' : ''
                  }`}
                >
                  Date
                  {sortField === 'created_at' && (
                    sortDirection === 'desc' ? <SortDesc className="h-3 w-3" /> : <SortAsc className="h-3 w-3" />
                  )}
                </button>
                <button
                  onClick={() => handleSort('title')}
                  className={`flex items-center gap-1 px-2 py-1 rounded hover:bg-gray-100 ${
                    sortField === 'title' ? 'text-blue-600' : ''
                  }`}
                >
                  Title
                  {sortField === 'title' && (
                    sortDirection === 'desc' ? <SortDesc className="h-3 w-3" /> : <SortAsc className="h-3 w-3" />
                  )}
                </button>
                <button
                  onClick={() => handleSort('heart')}
                  className={`flex items-center gap-1 px-2 py-1 rounded hover:bg-gray-100 ${
                    sortField === 'heart' ? 'text-blue-600' : ''
                  }`}
                >
                  Likes
                  {sortField === 'heart' && (
                    sortDirection === 'desc' ? <SortDesc className="h-3 w-3" /> : <SortAsc className="h-3 w-3" />
                  )}
                </button>
              </div>
            </div>
            
            <div className="text-sm text-gray-500">
              {processedArticles.length} of {articles.length} articles
            </div>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="py-12 text-center">
            <Loader2 className="h-6 w-6 animate-spin text-gray-400 mx-auto" />
            <p className="mt-2 text-sm text-gray-500">Loading articles...</p>
          </div>
        ) : processedArticles.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {processedArticles.map((article) => {
              const statusInfo = getStatusInfo(article.status);
              const StatusIcon = statusInfo.icon;
              const isSelected = selectedArticles.has(article.article_id);
              const isUpdating = updatingId === article.article_id;
              
              return (
                <div key={article.article_id} className={`p-6 hover:bg-gray-50 transition-colors ${isSelected ? 'bg-blue-50' : ''}`}>
                  <div className="flex items-start gap-4">
                    {/* Checkbox */}
                    <div className="flex-shrink-0 pt-1">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleSelectArticle(article.article_id)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          {/* Title and Status */}
                          <div className="flex items-center gap-3 mb-2">
                            <a
                              href={article.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-lg font-semibold text-gray-900 hover:text-blue-600 transition-colors flex items-center gap-2 group"
                            >
                              <span className="line-clamp-2">{article.title}</span>
                              <ExternalLink className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                            </a>
                            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${statusInfo.color} flex-shrink-0`}>
                              <StatusIcon className={`h-3 w-3 ${statusInfo.iconColor}`} />
                              {statusInfo.label}
                            </span>
                          </div>
                          
                          {/* Metadata */}
                          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-3">
                            <div className="flex items-center gap-1">
                              <User className="h-4 w-4 flex-shrink-0" />
                              <span className="truncate">
                                {article.registrar.display_name || article.registrar.username}
                              </span>
                            </div>
                            {article.org?.name && (
                              <div className="flex items-center gap-1">
                                <Building className="h-4 w-4 flex-shrink-0" />
                                <span className="truncate">{article.org.name}</span>
                              </div>
                            )}
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4 flex-shrink-0" />
                              <span>{new Date(article.created_at).toLocaleDateString()}</span>
                            </div>
                          </div>

                          {/* Stats */}
                          <div className="flex items-center gap-6 text-sm text-gray-500">
                            <div className="flex items-center gap-1">
                              <Heart className="h-4 w-4 text-red-400" />
                              <span>{article.heart || 0} likes</span>
                            </div>
                            {article.view_count !== undefined && (
                              <div className="flex items-center gap-1">
                                <Eye className="h-4 w-4 text-blue-400" />
                                <span>{article.view_count.toLocaleString()} views</span>
                              </div>
                            )}
                            <div className="text-xs text-gray-400">
                              ID: {article.article_id}
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 ml-6 flex-shrink-0">
                          {/* Status-specific actions */}
                          {article.status === 1 && (
                            <>
                              <button
                                onClick={() => updateArticleStatus(article.article_id, 0)}
                                disabled={isUpdating}
                                className="inline-flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                title="Publish article"
                              >
                                {isUpdating ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <CheckCircle className="h-4 w-4" />
                                )}
                                Publish
                              </button>
                              <button
                                onClick={() => updateArticleStatus(article.article_id, 2)}
                                disabled={isUpdating}
                                className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                title="Reject article"
                              >
                                {isUpdating ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <XCircle className="h-4 w-4" />
                                )}
                                Reject
                              </button>
                            </>
                          )}
                          
                          {article.status === 0 && (
                            <button
                              onClick={() => updateArticleStatus(article.article_id, 2)}
                              disabled={isUpdating}
                              className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                              title="Archive article"
                            >
                              {isUpdating ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Archive className="h-4 w-4" />
                              )}
                              Archive
                            </button>
                          )}

                          {article.status === 2 && (
                            <button
                              onClick={() => updateArticleStatus(article.article_id, 0)}
                              disabled={isUpdating}
                              className="inline-flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                              title="Publish article"
                            >
                              {isUpdating ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Globe className="h-4 w-4" />
                              )}
                              Publish
                            </button>
                          )}

                          {/* View button */}
                          <a
                            href={article.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="View article"
                          >
                            <Eye className="h-4 w-4" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-12 text-center">
            <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No articles found</h3>
            <p className="text-gray-500 mb-4">
              {search ? 'Try adjusting your search terms' : 'No articles match the current filter'}
            </p>
            {search && (
              <button
                onClick={() => {
                  setSearchInput('');
                  setSearch('');
                }}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                Clear search
              </button>
            )}
          </div>
        )}
      </div>

      {/* Footer Info */}
      {articles.length > 0 && (
        <div className="flex items-center justify-between text-sm text-gray-500 bg-gray-50 rounded-lg p-4">
          <div>
            Showing {processedArticles.length} of {articles.length} articles
            {search && ` matching "${search}"`}
          </div>
          <div className="flex items-center gap-4">
            <span>Total Views: {stats.totalViews.toLocaleString()}</span>
            <span>Total Likes: {stats.totalLikes.toLocaleString()}</span>
          </div>
        </div>
      )}
    </div>
  );
}