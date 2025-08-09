/**
 * Categories Hook - Clean Architecture Version
 * 
 * Manages category data with caching and clean architecture patterns
 */

import { useState, useEffect, useCallback } from 'react';
import { categoriesApi } from '@/src/infrastructure/api';

export interface Category {
  id: number;
  name: string;
  slug?: string;
  description?: string;
  count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface CategoryWithCount extends Category {
  article_count: number;
  project_count: number;
}

export interface UseCategoriesResult {
  categories: Category[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  getCategoryById: (id: number) => Category | undefined;
  getCategoryByName: (name: string) => Category | undefined;
}

interface CategoriesCache {
  data: Category[];
  timestamp: number;
}

const CACHE_KEY = 'categories_cache';
const CACHE_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes

export function useCategories(autoFetch: boolean = true): UseCategoriesResult {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Using OpenAPI generated categoriesApi

  // Cache management
  const getCachedCategories = useCallback((): Category[] | null => {
    if (typeof window === 'undefined') return null;

    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (!cached) return null;

      const cacheData: CategoriesCache = JSON.parse(cached);
      const isExpired = Date.now() - cacheData.timestamp > CACHE_EXPIRY_MS;

      if (isExpired) {
        localStorage.removeItem(CACHE_KEY);
        return null;
      }

      return cacheData.data;
    } catch (error) {
      console.warn('Failed to get cached categories:', error);
      return null;
    }
  }, []);

  const setCachedCategories = useCallback((data: Category[]) => {
    if (typeof window === 'undefined') return;

    try {
      const cacheData: CategoriesCache = {
        data,
        timestamp: Date.now()
      };
      localStorage.setItem(CACHE_KEY, JSON.stringify(cacheData));
    } catch (error) {
      console.warn('Failed to cache categories:', error);
    }
  }, []);

  // Fetch categories
  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Try cache first
      const cachedData = getCachedCategories();
      if (cachedData) {
        setCategories(cachedData);
        setLoading(false);
        return;
      }

      // Fetch from API
      const response = await categoriesApi.getArticleCategoriesApiV1CategoriesArticlesGet();

      if (!response.data) {
        throw new Error('Failed to fetch categories');
      }

      const categoriesData = response.data.data || [];
      
      // Update state and cache
      setCategories(categoriesData);
      setCachedCategories(categoriesData);

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.error('Failed to fetch categories:', errorMessage);
      setError(errorMessage);

      // Fallback to cache if available
      const cachedData = getCachedCategories();
      if (cachedData) {
        setCategories(cachedData);
      }
    } finally {
      setLoading(false);
    }
  }, [apiClient, getCachedCategories, setCachedCategories]);

  // Refresh categories
  const refresh = useCallback(async () => {
    // Clear cache
    if (typeof window !== 'undefined') {
      localStorage.removeItem(CACHE_KEY);
    }
    
    await fetchCategories();
  }, [fetchCategories]);

  // Utility functions
  const getCategoryById = useCallback((id: number): Category | undefined => {
    return categories.find(category => category.id === id);
  }, [categories]);

  const getCategoryByName = useCallback((name: string): Category | undefined => {
    return categories.find(category => 
      category.name.toLowerCase() === name.toLowerCase()
    );
  }, [categories]);

  // Initial fetch
  useEffect(() => {
    if (autoFetch) {
      fetchCategories();
    }
  }, [autoFetch, fetchCategories]);

  return {
    categories,
    loading,
    error,
    refresh,
    getCategoryById,
    getCategoryByName,
  };
}

/**
 * Hook for article categories with statistics
 */
export function useArticleCategories(): UseCategoriesResult & {
  categoriesWithCount: CategoryWithCount[];
} {
  const basicCategories = useCategories();
  const [categoriesWithCount, setCategoriesWithCount] = useState<CategoryWithCount[]>([]);

  // Using OpenAPI generated categoriesApi

  // Fetch categories with count
  const fetchCategoriesWithCount = useCallback(async () => {
    try {
      // TODO: Implement when category counts API is available
      const response = await categoriesApi.getArticleCategoriesApiV1CategoriesArticlesGet();

      if (response.data && response.data.data) {
        // Map to CategoryWithCount format
        const withCount = response.data.data.map(cat => ({
          ...cat,
          article_count: 0,
          project_count: 0
        }));
        setCategoriesWithCount(withCount);
      }
    } catch (error) {
      console.error('Failed to fetch categories with count:', error);
    }
  }, [apiClient]);

  useEffect(() => {
    if (basicCategories.categories.length > 0) {
      fetchCategoriesWithCount();
    }
  }, [basicCategories.categories.length, fetchCategoriesWithCount]);

  return {
    ...basicCategories,
    categoriesWithCount,
  };
}

/**
 * Hook for project categories
 */
export function useProjectCategories(): UseCategoriesResult {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Using OpenAPI generated categoriesApi

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // TODO: Implement when project categories API is available
      const response = await categoriesApi.getProjectCategoriesApiV1CategoriesProjectsGet();

      if (!response.data) {
        throw new Error('Failed to fetch project categories');
      }

      setCategories(response.data.data || []);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.error('Failed to fetch project categories:', errorMessage);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient]);

  const refresh = useCallback(async () => {
    await fetchCategories();
  }, [fetchCategories]);

  const getCategoryById = useCallback((id: number): Category | undefined => {
    return categories.find(category => category.id === id);
  }, [categories]);

  const getCategoryByName = useCallback((name: string): Category | undefined => {
    return categories.find(category => 
      category.name.toLowerCase() === name.toLowerCase()
    );
  }, [categories]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  return {
    categories,
    loading,
    error,
    refresh,
    getCategoryById,
    getCategoryByName,
  };
}

/**
 * Bridge hook for backward compatibility
 */
export function useCategoriesBridge(open: boolean) {
  const { categories, loading, error } = useCategories(open);

  return {
    categories,
    loading,
    error,
  };
}