/**
 * Pagination Hook - Clean Architecture Version
 * 
 * A comprehensive pagination hook with advanced features and clean architecture principles
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { apiClient } from '@/src/infrastructure/api/axios-instance';

export interface PaginationConfig {
  initialPage?: number;
  initialSize?: number;
  autoFetch?: boolean;
  retryAttempts?: number;
  retryDelay?: number;
  cacheTime?: number;
  staleTime?: number;
}

export interface PaginationParams {
  page: number;
  size: number;
  [key: string]: any; // Additional query parameters
}

export interface PaginationMeta {
  page: number;
  size: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface PaginationData<T> {
  items: T[];
  meta: PaginationMeta;
}

export interface PaginationResult<T> {
  data: PaginationData<T> | null;
  loading: boolean;
  error: string | null;
  meta: PaginationMeta | null;
  
  // Navigation methods
  nextPage: () => Promise<void>;
  previousPage: () => Promise<void>;
  goToPage: (page: number) => Promise<void>;
  setPageSize: (size: number) => Promise<void>;
  refresh: () => Promise<void>;
  
  // State management
  canGoNext: boolean;
  canGoPrevious: boolean;
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

const DEFAULT_CONFIG: Required<PaginationConfig> = {
  initialPage: 1,
  initialSize: 10,
  autoFetch: true,
  retryAttempts: 3,
  retryDelay: 1000,
  cacheTime: 5 * 60 * 1000, // 5 minutes
  staleTime: 30 * 1000, // 30 seconds
};

export function usePagination<T>(
  endpoint: string,
  additionalParams: Record<string, any> = {},
  config: PaginationConfig = {},
  dependencies: React.DependencyList = []
): PaginationResult<T> {
  // Merge config with defaults
  const finalConfig = { ...DEFAULT_CONFIG, ...config };

  // State management
  const [data, setData] = useState<PaginationData<T> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(finalConfig.initialPage);
  const [pageSize, setPageSizeState] = useState(finalConfig.initialSize);

  // Refs for cleanup and caching
  const abortControllerRef = useRef<AbortController | null>(null);
  const cacheRef = useRef<Map<string, { data: PaginationData<T>; timestamp: number }>>(new Map());
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Using Axios instance directly for pagination

  // Generate cache key
  const generateCacheKey = useCallback((page: number, size: number, params: Record<string, any>) => {
    return `${endpoint}_${page}_${size}_${JSON.stringify(params)}`;
  }, [endpoint]);

  // Check cache
  const getCachedData = useCallback((cacheKey: string): PaginationData<T> | null => {
    const cached = cacheRef.current.get(cacheKey);
    if (!cached) return null;

    const isStale = Date.now() - cached.timestamp > finalConfig.staleTime;
    const isExpired = Date.now() - cached.timestamp > finalConfig.cacheTime;

    if (isExpired) {
      cacheRef.current.delete(cacheKey);
      return null;
    }

    return isStale ? null : cached.data;
  }, [finalConfig.staleTime, finalConfig.cacheTime]);

  // Set cache
  const setCachedData = useCallback((cacheKey: string, data: PaginationData<T>) => {
    cacheRef.current.set(cacheKey, {
      data,
      timestamp: Date.now()
    });
  }, []);

  // Fetch data with retry logic
  const fetchData = useCallback(async (
    page: number, 
    size: number, 
    params: Record<string, any> = {},
    retryCount = 0
  ): Promise<void> => {
    const cacheKey = generateCacheKey(page, size, { ...additionalParams, ...params });
    
    // Check cache first
    const cachedData = getCachedData(cacheKey);
    if (cachedData && retryCount === 0) {
      setData(cachedData);
      return;
    }

    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new abort controller
    abortControllerRef.current = new AbortController();

    try {
      setLoading(true);
      setError(null);

      // Clear retry timeout
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
        retryTimeoutRef.current = null;
      }

      // Build query parameters
      const queryParams = new URLSearchParams({
        page: page.toString(),
        size: size.toString(),
        ...additionalParams,
        ...params
      });

      const url = `${endpoint}?${queryParams.toString()}`;

      // Make API request
      const response = await apiClient.get<{
        success: boolean;
        data: T[];
        meta?: {
          page: number;
          per_page: number;
          total: number;
          total_pages: number;
        };
      }>(url, {
        signal: abortControllerRef.current.signal
      });

      if (!response.success) {
        throw new Error('Failed to fetch data');
      }

      // Transform response to our format
      const meta: PaginationMeta = response.meta ? {
        page: response.meta.page,
        size: response.meta.per_page,
        total: response.meta.total,
        totalPages: response.meta.total_pages,
        hasNext: response.meta.page < response.meta.total_pages,
        hasPrevious: response.meta.page > 1
      } : {
        page,
        size,
        total: response.data.length,
        totalPages: Math.ceil(response.data.length / size),
        hasNext: false,
        hasPrevious: page > 1
      };

      const paginationData: PaginationData<T> = {
        items: response.data,
        meta
      };

      // Cache the result
      setCachedData(cacheKey, paginationData);
      
      // Update state
      setData(paginationData);
      setCurrentPage(page);
      setPageSizeState(size);

    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return; // Request was cancelled, don't set error
      }

      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      
      // Retry logic
      if (retryCount < finalConfig.retryAttempts) {
        console.warn(`Pagination request failed, retrying... (${retryCount + 1}/${finalConfig.retryAttempts})`);
        
        retryTimeoutRef.current = setTimeout(() => {
          fetchData(page, size, params, retryCount + 1);
        }, finalConfig.retryDelay * Math.pow(2, retryCount)); // Exponential backoff
        
        return;
      }

      console.error('Pagination request failed:', errorMessage);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [
    endpoint,
    additionalParams,
    generateCacheKey,
    getCachedData,
    setCachedData,
    apiClient,
    finalConfig.retryAttempts,
    finalConfig.retryDelay
  ]);

  // Navigation methods
  const nextPage = useCallback(async () => {
    if (data?.meta.hasNext) {
      await fetchData(currentPage + 1, pageSize);
    }
  }, [data?.meta.hasNext, currentPage, pageSize, fetchData]);

  const previousPage = useCallback(async () => {
    if (data?.meta.hasPrevious) {
      await fetchData(currentPage - 1, pageSize);
    }
  }, [data?.meta.hasPrevious, currentPage, pageSize, fetchData]);

  const goToPage = useCallback(async (page: number) => {
    if (page >= 1 && (!data?.meta.totalPages || page <= data.meta.totalPages)) {
      await fetchData(page, pageSize);
    }
  }, [data?.meta.totalPages, pageSize, fetchData]);

  const setPageSize = useCallback(async (newSize: number) => {
    if (newSize > 0) {
      // Calculate equivalent page for new size
      const currentItemIndex = (currentPage - 1) * pageSize;
      const newPage = Math.floor(currentItemIndex / newSize) + 1;
      
      await fetchData(newPage, newSize);
    }
  }, [currentPage, pageSize, fetchData]);

  const refresh = useCallback(async () => {
    // Clear cache for current request
    const cacheKey = generateCacheKey(currentPage, pageSize, additionalParams);
    cacheRef.current.delete(cacheKey);
    
    await fetchData(currentPage, pageSize);
  }, [currentPage, pageSize, additionalParams, fetchData, generateCacheKey]);

  // Initial fetch
  useEffect(() => {
    if (finalConfig.autoFetch) {
      fetchData(currentPage, pageSize);
    }

    // Cleanup function
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, [finalConfig.autoFetch, ...dependencies]);

  // Computed values
  const meta = data?.meta || null;
  const canGoNext = meta?.hasNext || false;
  const canGoPrevious = meta?.hasPrevious || false;
  const totalItems = meta?.total || 0;
  const totalPages = meta?.totalPages || 0;

  return {
    data,
    loading,
    error,
    meta,
    nextPage,
    previousPage,
    goToPage,
    setPageSize,
    refresh,
    canGoNext,
    canGoPrevious,
    currentPage,
    pageSize,
    totalItems,
    totalPages,
  };
}

/**
 * Simple pagination hook for backward compatibility
 */
export function useSimplePagination<T>(
  endpoint: string,
  dependencies: React.DependencyList = []
) {
  const { data, loading, error } = usePagination<T>(
    endpoint,
    {},
    { initialSize: 10 },
    dependencies
  );

  // Transform to legacy format
  const legacyData = data ? {
    idx: data.meta.page,
    size: data.meta.size,
    total: data.meta.total,
    items: data.items
  } : null;

  return { data: legacyData, loading, error };
}