/**
 * Clean Articles Hook
 * 
 * Provides clean architecture interface for article operations
 */

import { useState, useEffect, useCallback } from 'react';
import { ArticleService } from '../../application/services/ArticleService';
import { Article, ArticleStatus, ArticleType, ArticleLanguage } from '../../domain/entities/Article';
import { Container } from '../../infrastructure/di/Container';

export interface UseArticlesParams {
  query?: string;
  status?: ArticleStatus;
  type?: ArticleType;
  language?: ArticleLanguage;
  authorUsername?: string;
  categoryId?: number;
  tags?: string[];
  page?: number;
  size?: number;
  sortBy?: 'created_at' | 'updated_at' | 'published_at' | 'likes_desc' | 'views_desc' | 'title';
  sortOrder?: 'asc' | 'desc';
  autoLoad?: boolean;
}

export interface UseArticlesResult {
  articles: Article[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
  hasMore: boolean;
  isLoading: boolean;
  error: string | null;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  pagination: {
    currentPage: number;
    totalPages: number;
    goToPage: (page: number) => void;
  } | null;
  refresh: () => Promise<void>;
  loadMore: () => Promise<void>;
  createArticle: (articleData: CreateArticleData) => Promise<{ success: boolean; articleId?: string; errors?: string[] }>;
  updateArticle: (articleId: string, updates: UpdateArticleData) => Promise<{ success: boolean; errors?: string[] }>;
  likeArticle: (articleId: string) => Promise<{ success: boolean; newLikeCount?: number; errors?: string[] }>;
  unlikeArticle: (articleId: string) => Promise<{ success: boolean; newLikeCount?: number; errors?: string[] }>;
  publishArticle: (articleId: string) => Promise<{ success: boolean; errors?: string[] }>;
}

export interface CreateArticleData {
  title: string;
  url: string;
  type?: ArticleType;
  content?: string;
  description?: string;
  language?: ArticleLanguage;
  authors?: Array<{
    username: string;
    name?: string;
    profileImage?: string;
    socialMedia?: {
      twitter?: string;
      github?: string;
    };
  }>;
  categories?: Array<{
    id: number;
    name: string;
    type: string;
  }>;
  tags?: string[];
  image?: {
    url: string;
    alt?: string;
    width?: number;
    height?: number;
  };
}

export interface UpdateArticleData {
  title?: string;
  url?: string;
  content?: string;
  description?: string;
  language?: ArticleLanguage;
  authors?: Array<{
    username: string;
    name?: string;
    profileImage?: string;
    socialMedia?: {
      twitter?: string;
      github?: string;
    };
  }>;
  categories?: Array<{
    id: number;
    name: string;
    type: string;
  }>;
  tags?: string[];
  image?: {
    url: string;
    alt?: string;
    width?: number;
    height?: number;
  } | null;
}

export function useCleanArticles(
  params: UseArticlesParams = {},
  dependencies: React.DependencyList = []
): UseArticlesResult {
  const [articles, setArticles] = useState<Article[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(params.page || 1);
  const [totalPages, setTotalPages] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState(params.query || '');

  const container = Container.getInstance();
  const articleService = container.resolve<ArticleService>('ArticleService');

  const loadArticles = useCallback(async (page = 1, append = false, searchQuery?: string) => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await articleService.getArticleList({
        ...params,
        query: searchQuery || searchTerm,
        page
      });

      if (response.success && response.result) {
        const result = response.result;
        
        if (append) {
          setArticles(prev => [...prev, ...result.articles]);
        } else {
          setArticles(result.articles);
        }
        
        setTotalCount(result.totalCount);
        setCurrentPage(result.currentPage);
        setTotalPages(result.totalPages);
        setHasMore(result.hasMore);
      } else {
        setError(response.errors?.join(', ') || 'Failed to load articles');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  }, [articleService, searchTerm, ...Object.values(params), ...dependencies]);

  const refresh = useCallback(async () => {
    await loadArticles(1, false);
  }, [loadArticles]);

  const loadMore = useCallback(async () => {
    if (hasMore && !isLoading) {
      await loadArticles(currentPage + 1, true);
    }
  }, [loadArticles, hasMore, isLoading, currentPage]);

  const goToPage = useCallback(async (page: number) => {
    if (page >= 1 && page <= totalPages && page !== currentPage) {
      await loadArticles(page, false);
    }
  }, [loadArticles, totalPages, currentPage]);

  const pagination = totalPages > 1 ? {
    currentPage,
    totalPages,
    goToPage
  } : null;

  const createArticle = useCallback(async (articleData: CreateArticleData) => {
    try {
      // Get current user ID from auth context or container
      const authService = container.resolve('AuthService') as any;
      const currentUser = authService.getCurrentUser();
      
      if (!currentUser) {
        return { success: false, errors: ['User not authenticated'] };
      }

      const response = await articleService.createArticle({
        registrarId: currentUser.id,
        ...articleData
      });

      if (response.success) {
        await refresh(); // Reload articles after creation
      }

      return response;
    } catch (err) {
      return {
        success: false,
        errors: [err instanceof Error ? err.message : 'Failed to create article']
      };
    }
  }, [articleService, container, refresh]);

  const updateArticle = useCallback(async (articleId: string, updates: UpdateArticleData) => {
    try {
      const authService = container.resolve('AuthService') as any;
      const currentUser = authService.getCurrentUser();
      
      if (!currentUser) {
        return { success: false, errors: ['User not authenticated'] };
      }

      const response = await articleService.updateArticle({
        articleId,
        userId: currentUser.id,
        ...updates
      });

      if (response.success) {
        await refresh(); // Reload articles after update
      }

      return response;
    } catch (err) {
      return {
        success: false,
        errors: [err instanceof Error ? err.message : 'Failed to update article']
      };
    }
  }, [articleService, container, refresh]);

  const likeArticle = useCallback(async (articleId: string) => {
    try {
      const authService = container.resolve('AuthService') as any;
      const currentUser = authService.getCurrentUser();
      
      if (!currentUser) {
        return { success: false, errors: ['User not authenticated'] };
      }

      const response = await articleService.likeArticle(articleId, currentUser.id);

      if (response.success) {
        // Refresh articles after like to get updated state
        await refresh();
      }

      return response;
    } catch (err) {
      return {
        success: false,
        errors: [err instanceof Error ? err.message : 'Failed to like article']
      };
    }
  }, [articleService, container]);

  const unlikeArticle = useCallback(async (articleId: string) => {
    try {
      const authService = container.resolve('AuthService') as any;
      const currentUser = authService.getCurrentUser();
      
      if (!currentUser) {
        return { success: false, errors: ['User not authenticated'] };
      }

      const response = await articleService.unlikeArticle(articleId, currentUser.id);

      if (response.success) {
        // Refresh articles after unlike to get updated state
        await refresh();
      }

      return response;
    } catch (err) {
      return {
        success: false,
        errors: [err instanceof Error ? err.message : 'Failed to unlike article']
      };
    }
  }, [articleService, container]);

  const publishArticle = useCallback(async (articleId: string) => {
    try {
      const authService = container.resolve('AuthService') as any;
      const currentUser = authService.getCurrentUser();
      
      if (!currentUser) {
        return { success: false, errors: ['User not authenticated'] };
      }

      const response = await articleService.publishArticle({
        articleId,
        userId: currentUser.id
      });

      if (response.success) {
        await refresh(); // Reload articles after publishing
      }

      return response;
    } catch (err) {
      return {
        success: false,
        errors: [err instanceof Error ? err.message : 'Failed to publish article']
      };
    }
  }, [articleService, container, refresh]);

  // Auto-load on mount and dependency changes
  useEffect(() => {
    if (params.autoLoad !== false) {
      loadArticles(params.page || 1, false);
    }
  }, [loadArticles, params.autoLoad]);

  // Handle search term changes
  useEffect(() => {
    if (searchTerm !== (params.query || '')) {
      const timeoutId = setTimeout(() => {
        loadArticles(1, false, searchTerm);
      }, 300); // Debounce search
      
      return () => clearTimeout(timeoutId);
    }
  }, [searchTerm, loadArticles]);

  return {
    articles,
    totalCount,
    currentPage,
    totalPages,
    hasMore,
    isLoading,
    error,
    searchTerm,
    setSearchTerm,
    pagination,
    refresh,
    loadMore,
    createArticle,
    updateArticle,
    likeArticle,
    unlikeArticle,
    publishArticle
  };
}