/**
 * Clean Architecture Bookmarks Hook
 * 
 * Presentation layer hooks for bookmarks using clean architecture
 */

import { useState, useEffect, useCallback } from 'react';
import { initializeContainer } from '../../infrastructure/di/ServiceConfiguration';
import { GetUserBookmarksUseCase } from '../../application/use-cases/bookmarks/GetUserBookmarksUseCase';
import { ToggleBookmarkUseCase } from '../../application/use-cases/bookmarks/ToggleBookmarkUseCase';
import { CheckBookmarkStatusUseCase } from '../../application/use-cases/bookmarks/CheckBookmarkStatusUseCase';
import { GetBookmarkStatsUseCase } from '../../application/use-cases/bookmarks/GetBookmarkStatsUseCase';
import { BookmarkContentType } from '../../domain/entities/Bookmark';
import { useAuthBridge } from './useAuthBridge';

// Legacy compatibility types
interface LegacyBookmark {
  id: number;
  user_id: number;
  content_type: BookmarkContentType;
  content_id: number;
  created_at: string;
  article?: any;
  project?: any;
  user?: any;
}

interface BookmarkListParams {
  page?: number;
  size?: number;
  content_type?: BookmarkContentType;
}

interface BookmarkStats {
  total_bookmarks: number;
  articles_bookmarked: number;
  projects_bookmarked: number;
  users_bookmarked: number;
}

// Main bookmarks hook
interface CleanBookmarksHookReturn {
  bookmarks: LegacyBookmark[];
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

export function useCleanBookmarks(params?: BookmarkListParams): CleanBookmarksHookReturn {
  const { auth } = useAuthBridge();
  const [bookmarks, setBookmarks] = useState<LegacyBookmark[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  // Get dependencies from DI container
  const container = initializeContainer();
  const getBookmarksUseCase = container.resolve<GetUserBookmarksUseCase>('GetUserBookmarksUseCase');
  const toggleBookmarkUseCase = container.resolve<ToggleBookmarkUseCase>('ToggleBookmarkUseCase');

  // Fetch bookmarks
  const fetchBookmarks = useCallback(async (pageNum = 1, append = false) => {
    if (!auth?.user?.id) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await getBookmarksUseCase.execute({
        userId: auth.user.id.toString(),
        page: pageNum,
        size: params?.size || 10,
        contentType: params?.content_type
      });

      // Convert to legacy format
      const legacyBookmarks = response.bookmarks.map(bookmark => ({
        id: parseInt(bookmark.id.split('_')[1]) || Date.now(),
        user_id: parseInt(bookmark.userId),
        content_type: bookmark.contentType,
        content_id: bookmark.contentId,
        created_at: bookmark.createdAt.toISOString()
      }));

      if (append) {
        setBookmarks(prev => [...prev, ...legacyBookmarks]);
      } else {
        setBookmarks(legacyBookmarks);
      }

      // Update pagination info
      setTotalPages(response.pagination.totalPages);
      setHasMore(response.pagination.hasMore);
      setPage(pageNum);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.error('Failed to fetch bookmarks:', errorMessage);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [auth?.user?.id, params?.size, params?.content_type, getBookmarksUseCase]);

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
    if (!auth?.user?.id) {
      return false;
    }

    try {
      const response = await toggleBookmarkUseCase.execute({
        userId: auth.user.id.toString(),
        contentType,
        contentId
      });

      // Refresh bookmarks list to reflect changes
      await refreshBookmarks();
      return response.bookmarked;
    } catch (err) {
      console.error('Failed to toggle bookmark:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      return false;
    }
  }, [auth?.user?.id, toggleBookmarkUseCase, refreshBookmarks]);

  // Remove bookmark
  const removeBookmark = useCallback(async (contentType: BookmarkContentType, contentId: number): Promise<boolean> => {
    if (!auth?.user?.id) {
      return false;
    }

    try {
      const response = await toggleBookmarkUseCase.execute({
        userId: auth.user.id.toString(),
        contentType,
        contentId
      });

      if (!response.bookmarked) {
        // Remove from local state immediately for better UX
        setBookmarks(prev => prev.filter(bookmark => 
          !(bookmark.content_type === contentType && bookmark.content_id === contentId)
        ));
        return true;
      }

      return false;
    } catch (err) {
      console.error('Failed to remove bookmark:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      return false;
    }
  }, [auth?.user?.id, toggleBookmarkUseCase]);

  // Initial fetch
  useEffect(() => {
    if (auth?.user?.id) {
      fetchBookmarks(1, false);
    } else {
      setLoading(false);
      setBookmarks([]);
    }
  }, [auth?.user?.id, fetchBookmarks]);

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
interface CleanBookmarkStatusHookReturn {
  isBookmarked: boolean;
  loading: boolean;
  error: string | null;
  toggleBookmark: () => Promise<boolean>;
  checkStatus: () => Promise<void>;
}

export function useCleanBookmarkStatus(
  contentType: BookmarkContentType, 
  contentId: number
): CleanBookmarkStatusHookReturn {
  const { auth } = useAuthBridge();
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Get dependencies from DI container
  const container = initializeContainer();
  const checkStatusUseCase = container.resolve<CheckBookmarkStatusUseCase>('CheckBookmarkStatusUseCase');
  const toggleBookmarkUseCase = container.resolve<ToggleBookmarkUseCase>('ToggleBookmarkUseCase');

  // Check bookmark status
  const checkStatus = useCallback(async () => {
    if (!auth?.user?.id) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await checkStatusUseCase.execute({
        userId: auth.user.id.toString(),
        contentType,
        contentId
      });

      setIsBookmarked(response.bookmarked);
    } catch (err) {
      console.error('Failed to check bookmark status:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [auth?.user?.id, contentType, contentId, checkStatusUseCase]);

  // Toggle bookmark
  const toggleBookmark = useCallback(async (): Promise<boolean> => {
    if (!auth?.user?.id) {
      return false;
    }

    try {
      setError(null);

      const response = await toggleBookmarkUseCase.execute({
        userId: auth.user.id.toString(),
        contentType,
        contentId
      });

      setIsBookmarked(response.bookmarked);
      return response.bookmarked;
    } catch (err) {
      console.error('Failed to toggle bookmark:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      return isBookmarked; // Return current status on error
    }
  }, [auth?.user?.id, contentType, contentId, isBookmarked, toggleBookmarkUseCase]);

  // Initial status check
  useEffect(() => {
    if (auth?.user?.id && contentType && contentId) {
      checkStatus();
    } else {
      setLoading(false);
      setIsBookmarked(false);
    }
  }, [auth?.user?.id, contentType, contentId, checkStatus]);

  return {
    isBookmarked,
    loading,
    error,
    toggleBookmark,
    checkStatus,
  };
}

// Hook for bookmark statistics
export function useCleanBookmarkStats() {
  const { auth } = useAuthBridge();
  const [stats, setStats] = useState<BookmarkStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Get dependencies from DI container
  const container = initializeContainer();
  const getStatsUseCase = container.resolve<GetBookmarkStatsUseCase>('GetBookmarkStatsUseCase');

  useEffect(() => {
    if (!auth?.user?.id) {
      setLoading(false);
      return;
    }

    const fetchStats = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await getStatsUseCase.execute({
          userId: auth.user.id.toString()
        });

        // Convert to legacy format
        const legacyStats: BookmarkStats = {
          total_bookmarks: response.stats.total,
          articles_bookmarked: response.stats.articles,
          projects_bookmarked: response.stats.projects,
          users_bookmarked: response.stats.users
        };

        setStats(legacyStats);
      } catch (err) {
        console.error('Failed to fetch bookmark stats:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [auth?.user?.id, getStatsUseCase]);

  return { stats, loading, error };
}