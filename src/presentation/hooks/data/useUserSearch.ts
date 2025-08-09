/**
 * User Search Hook - Clean Architecture Version
 * 
 * Advanced user search with debouncing, caching, and search suggestions
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { usersApi } from '@/src/infrastructure/api';
import { useDebounce } from '../core/useDebounce';

export interface UserSearchResult {
  id: number;
  username: string;
  email?: string;
  profile?: {
    url: string;
    filename: string;
    mime_type: string;
  };
  bio?: string;
  verified?: boolean;
  follower_count?: number;
  following_count?: number;
  article_count?: number;
  project_count?: number;
}

export interface SearchSuggestion {
  query: string;
  count: number;
  lastUsed: Date;
}

export interface UseUserSearchResult {
  users: UserSearchResult[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  totalCount: number;
  suggestions: SearchSuggestion[];
  
  // Actions
  search: (query: string) => Promise<void>;
  loadMore: () => Promise<void>;
  clearSearch: () => void;
  clearHistory: () => void;
  retry: () => Promise<void>;
}

interface SearchCache {
  [query: string]: {
    users: UserSearchResult[];
    totalCount: number;
    timestamp: number;
    page: number;
  };
}

interface SearchConfig {
  debounceMs: number;
  pageSize: number;
  cacheTimeMs: number;
  maxSuggestions: number;
  minQueryLength: number;
}

const DEFAULT_CONFIG: SearchConfig = {
  debounceMs: 300,
  pageSize: 10,
  cacheTimeMs: 5 * 60 * 1000, // 5 minutes
  maxSuggestions: 10,
  minQueryLength: 2,
};

const CACHE_KEY = 'user_search_cache';
const SUGGESTIONS_KEY = 'user_search_suggestions';

export function useUserSearch(
  initialQuery: string = '',
  config: Partial<SearchConfig> = {}
): UseUserSearchResult {
  const finalConfig = { ...DEFAULT_CONFIG, ...config };

  // State management
  const [query, setQuery] = useState(initialQuery);
  const [users, setUsers] = useState<UserSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);

  // Refs for cleanup
  const abortControllerRef = useRef<AbortController | null>(null);
  const cacheRef = useRef<SearchCache>({});

  // Debounced query
  const debouncedQuery = useDebounce(query, finalConfig.debounceMs);

  // Using OpenAPI generated usersApi

  // Load cache and suggestions on mount
  useEffect(() => {
    loadCacheFromStorage();
    loadSuggestionsFromStorage();
  }, []);

  // Cache management
  const loadCacheFromStorage = useCallback(() => {
    if (typeof window === 'undefined') return;

    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsedCache: SearchCache = JSON.parse(cached);
        
        // Filter out expired entries
        const now = Date.now();
        const validCache: SearchCache = {};
        
        Object.entries(parsedCache).forEach(([key, value]) => {
          if (now - value.timestamp < finalConfig.cacheTimeMs) {
            validCache[key] = value;
          }
        });
        
        cacheRef.current = validCache;
        
        // Update localStorage with cleaned cache
        localStorage.setItem(CACHE_KEY, JSON.stringify(validCache));
      }
    } catch (error) {
      console.warn('Failed to load search cache:', error);
    }
  }, [finalConfig.cacheTimeMs]);

  const saveCacheToStorage = useCallback(() => {
    if (typeof window === 'undefined') return;

    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(cacheRef.current));
    } catch (error) {
      console.warn('Failed to save search cache:', error);
    }
  }, []);

  const loadSuggestionsFromStorage = useCallback(() => {
    if (typeof window === 'undefined') return;

    try {
      const stored = localStorage.getItem(SUGGESTIONS_KEY);
      if (stored) {
        const parsedSuggestions: SearchSuggestion[] = JSON.parse(stored).map((s: any) => ({
          ...s,
          lastUsed: new Date(s.lastUsed)
        }));
        setSuggestions(parsedSuggestions);
      }
    } catch (error) {
      console.warn('Failed to load search suggestions:', error);
    }
  }, []);

  const saveSuggestionsToStorage = useCallback((newSuggestions: SearchSuggestion[]) => {
    if (typeof window === 'undefined') return;

    try {
      localStorage.setItem(SUGGESTIONS_KEY, JSON.stringify(newSuggestions));
    } catch (error) {
      console.warn('Failed to save search suggestions:', error);
    }
  }, []);

  // Add to search suggestions
  const addToSuggestions = useCallback((searchQuery: string) => {
    if (searchQuery.length < finalConfig.minQueryLength) return;

    setSuggestions(prev => {
      const existing = prev.find(s => s.query.toLowerCase() === searchQuery.toLowerCase());
      let newSuggestions: SearchSuggestion[];

      if (existing) {
        // Update existing suggestion
        newSuggestions = prev.map(s => 
          s.query.toLowerCase() === searchQuery.toLowerCase()
            ? { ...s, count: s.count + 1, lastUsed: new Date() }
            : s
        );
      } else {
        // Add new suggestion
        newSuggestions = [
          ...prev,
          { query: searchQuery, count: 1, lastUsed: new Date() }
        ];
      }

      // Sort by usage count and recency, keep top N
      newSuggestions = newSuggestions
        .sort((a, b) => {
          const scoreA = a.count + (Date.now() - a.lastUsed.getTime()) / (24 * 60 * 60 * 1000) * -0.1;
          const scoreB = b.count + (Date.now() - b.lastUsed.getTime()) / (24 * 60 * 60 * 1000) * -0.1;
          return scoreB - scoreA;
        })
        .slice(0, finalConfig.maxSuggestions);

      saveSuggestionsToStorage(newSuggestions);
      return newSuggestions;
    });
  }, [finalConfig.minQueryLength, finalConfig.maxSuggestions, saveSuggestionsToStorage]);

  // Perform search
  const performSearch = useCallback(async (
    searchQuery: string,
    page: number = 1,
    append: boolean = false
  ) => {
    if (searchQuery.length < finalConfig.minQueryLength) {
      setUsers([]);
      setHasMore(false);
      setTotalCount(0);
      return;
    }

    const cacheKey = `${searchQuery}_${page}`;
    
    // Check cache first
    if (page === 1 && cacheRef.current[cacheKey]) {
      const cached = cacheRef.current[cacheKey];
      setUsers(cached.users);
      setTotalCount(cached.totalCount);
      setHasMore(cached.users.length < cached.totalCount);
      setCurrentPage(page);
      return;
    }

    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();

    try {
      setLoading(true);
      setError(null);

      // TODO: Implement when user search API is available in OpenAPI spec
      const response = await usersApi.searchUsersApiV1UsersSearchGet(
        { q: searchQuery, page, limit: finalConfig.pageSize },
        { signal: abortControllerRef.current.signal }
      );

      if (!response.data) {
        throw new Error('Search request failed');
      }

      const searchResults = response.data.data || [];
      const total = response.data.total || searchResults.length;

      // Cache the results
      cacheRef.current[cacheKey] = {
        users: searchResults,
        totalCount: total,
        timestamp: Date.now(),
        page
      };
      saveCacheToStorage();

      // Update state
      if (append && page > 1) {
        setUsers(prev => [...prev, ...searchResults]);
      } else {
        setUsers(searchResults);
      }
      
      setTotalCount(total);
      setHasMore(users.length + searchResults.length < total);
      setCurrentPage(page);

      // Add to suggestions
      if (page === 1) {
        addToSuggestions(searchQuery);
      }

    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return; // Request was cancelled
      }

      const errorMessage = err instanceof Error ? err.message : 'Search failed';
      console.error('User search failed:', errorMessage);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [
    finalConfig.minQueryLength,
    apiClient,
    saveCacheToStorage,
    addToSuggestions,
    users.length
  ]);

  // Public methods
  const search = useCallback(async (newQuery: string) => {
    setQuery(newQuery);
    setCurrentPage(1);
    await performSearch(newQuery, 1, false);
  }, [performSearch]);

  const loadMore = useCallback(async () => {
    if (hasMore && !loading && debouncedQuery) {
      await performSearch(debouncedQuery, currentPage + 1, true);
    }
  }, [hasMore, loading, debouncedQuery, currentPage, performSearch]);

  const clearSearch = useCallback(() => {
    setQuery('');
    setUsers([]);
    setHasMore(false);
    setTotalCount(0);
    setCurrentPage(1);
    setError(null);
  }, []);

  const clearHistory = useCallback(() => {
    setSuggestions([]);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(SUGGESTIONS_KEY);
      localStorage.removeItem(CACHE_KEY);
    }
    cacheRef.current = {};
  }, []);

  const retry = useCallback(async () => {
    if (debouncedQuery) {
      await performSearch(debouncedQuery, 1, false);
    }
  }, [debouncedQuery, performSearch]);

  // Auto-search when debounced query changes
  useEffect(() => {
    if (debouncedQuery !== query) return; // Only search when debouncing is complete
    
    performSearch(debouncedQuery, 1, false);
  }, [debouncedQuery, performSearch, query]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    users,
    loading,
    error,
    hasMore,
    totalCount,
    suggestions,
    search,
    loadMore,
    clearSearch,
    clearHistory,
    retry,
  };
}

/**
 * Bridge hook for backward compatibility
 */
export function useUserSearchBridge(query: string) {
  const { users, loading, error } = useUserSearch(query);

  return {
    users,
    loading,
    error,
  };
}