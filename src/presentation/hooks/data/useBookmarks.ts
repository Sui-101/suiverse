/**
 * Bookmark System Hooks
 * 
 * React hooks for managing bookmarks with the backend API
 */

import { useState, useEffect, useCallback } from 'react';
import { usersApi } from '@/src/infrastructure/api';
import { 
  Bookmark, 
  BookmarkContentType, 
  CreateBookmarkRequest, 
  BookmarkListParams,
  BookmarkStats 
} from '@/types/bookmark';

// Main bookmarks hook
interface UseBookmarksResult {
  bookmarks: Bookmark[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  page: number;
  totalPages: number;
  refreshBookmarks: () => Promise<void>;
  loadMore: () => Promise<void>;
  toggleBookmark: (contentType: BookmarkContentType, contentId: number) => Promise<boolean>;
  removeBookmark: (contentType: BookmarkContentType, contentId: number) => Promise<boolean>;
}

export function useBookmarks(params?: BookmarkListParams): UseBookmarksResult {
  // Remove apiClient, will use API directly
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  // Fetch bookmarks
  const fetchBookmarks = useCallback(async (pageNum = 1, append = false) => {
    try {
      setLoading(true);
      setError(null);

      // TODO: Bookmarks API not available in generated client
      // Need to implement when backend provides bookmarks endpoint
      // Silently return empty bookmarks - API not implemented yet
      // Return empty bookmarks without error
      setBookmarks([]);
      setTotalPages(0);
      setHasMore(false);
      setPage(pageNum);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.error('Failed to fetch bookmarks:', errorMessage);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [params?.size, params?.content_type]);

  // Refresh bookmarks (reset to page 1)
  const refreshBookmarks = useCallback(async () => {
    setPage(1);
    await fetchBookmarks(1, false);
  }, [fetchBookmarks]);

  // Load more bookmarks
  const loadMore = useCallback(async () => {
    if (hasMore && !loading) {
      const nextPage = page + 1;
      await fetchBookmarks(nextPage, true);
    }
  }, [hasMore, loading, page, fetchBookmarks]);

  // Toggle bookmark status
  const toggleBookmark = useCallback(async (contentType: BookmarkContentType, contentId: number): Promise<boolean> => {
    try {
      // TODO: Bookmarks API not available in generated client
      // Silently handle - API not implemented yet
      // Just return false for now
      return false;
    } catch (err) {
      console.error('Failed to toggle bookmark:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      return false;
    }
  }, [refreshBookmarks]);

  // Remove bookmark
  const removeBookmark = useCallback(async (contentType: BookmarkContentType, contentId: number): Promise<boolean> => {
    try {
      // TODO: Bookmarks API not available in generated client
      // Silently handle - API not implemented yet
      // Remove from local state for UI feedback
      setBookmarks(prev => prev.filter(bookmark => 
        !(bookmark.content_type === contentType && bookmark.content_id === contentId)
      ));
      return false;
    } catch (err) {
      console.error('Failed to remove bookmark:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      return false;
    }
  }, []);

  // Initial fetch
  useEffect(() => {
    fetchBookmarks(1, false);
  }, [fetchBookmarks]);

  return {
    bookmarks,
    loading,
    error,
    hasMore,
    page,
    totalPages,
    refreshBookmarks,
    loadMore,
    toggleBookmark,
    removeBookmark,
  };
}

// Hook for checking if a specific item is bookmarked
interface UseBookmarkStatusResult {
  isBookmarked: boolean;
  loading: boolean;
  error: string | null;
  toggleBookmark: () => Promise<boolean>;
  checkStatus: () => Promise<void>;
}

export function useBookmarkStatus(
  contentType: BookmarkContentType, 
  contentId: number
): UseBookmarkStatusResult {
  // Remove apiClient - will use API directly
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Check bookmark status
  const checkStatus = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // TODO: Bookmarks API not available in generated client
      // Silently return false - API not implemented yet
      // For now, just return false status without throwing error
      setIsBookmarked(false);
    } catch (err) {
      console.error('Failed to check bookmark status:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [contentType, contentId]);

  // Toggle bookmark
  const toggleBookmark = useCallback(async (): Promise<boolean> => {
    try {
      setError(null);

      // TODO: Bookmarks API not available in generated client
      // Silently handle - API not implemented yet
      // Toggle local state for UI feedback
      const newStatus = !isBookmarked;
      setIsBookmarked(newStatus);
      return newStatus;
    } catch (err) {
      console.error('Failed to toggle bookmark:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      return isBookmarked; // Return current status on error
    }
  }, [contentType, contentId, isBookmarked]);

  // Initial status check
  useEffect(() => {
    if (contentType && contentId) {
      checkStatus();
    }
  }, [checkStatus, contentType, contentId]);

  return {
    isBookmarked,
    loading,
    error,
    toggleBookmark,
    checkStatus,
  };
}

// Hook for bookmark statistics (if needed)
export function useBookmarkStats() {
  // Remove apiClient - will use API directly
  const [stats, setStats] = useState<BookmarkStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // This would require a separate API endpoint for bookmark stats
    // For now, we can calculate from the bookmarks list
    const fetchStats = async () => {
      try {
        setLoading(true);
        // TODO: Bookmarks API not available in generated client
        // Silently return default stats - API not implemented yet
        // Return default stats
        const stats: BookmarkStats = {
          total_bookmarks: 0,
          articles_bookmarked: 0,
          projects_bookmarked: 0,
          users_bookmarked: 0,
        };
        setStats(stats);
      } catch (err) {
        console.error('Failed to fetch bookmark stats:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return { stats, loading, error };
}

// Hook for creating bookmarks
export function useCreateBookmark() {
  // Remove apiClient - will use API directly
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createBookmark = useCallback(async (request: CreateBookmarkRequest): Promise<boolean> => {
    try {
      setLoading(true);
      setError(null);

      // TODO: Bookmarks API not available in generated client
      // Silently return false - API not implemented yet
      return false;
    } catch (err) {
      console.error('Failed to create bookmark:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    createBookmark,
    loading,
    error,
  };
}