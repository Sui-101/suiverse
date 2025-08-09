/**
 * Bookmarks Bridge Hook
 * 
 * Migration bridge that provides backward compatibility for legacy useBookmarks
 * while using clean architecture internally
 */

import { useState, useCallback } from 'react';
import { useCleanBookmarks, useCleanBookmarkStatus, useCleanBookmarkStats } from './useCleanBookmarks';
import { BookmarkContentType } from '../../domain/entities/Bookmark';

// Legacy compatibility types (from original types/bookmark.ts)
export interface Bookmark {
  id: number;
  user_id: number;
  content_type: BookmarkContentType;
  content_id: number;
  created_at: string;
  article?: any;
  project?: any;
  user?: any;
}

export interface CreateBookmarkRequest {
  content_type: BookmarkContentType;
  content_id: number;
}

export interface BookmarkListParams {
  page?: number;
  size?: number;
  content_type?: BookmarkContentType;
}

export interface BookmarkStats {
  total_bookmarks: number;
  articles_bookmarked: number;
  projects_bookmarked: number;
  users_bookmarked: number;
}

// Main bookmarks hook interface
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

/**
 * Bridge hook that maintains legacy API while using clean architecture internally
 * This can be used as a drop-in replacement for the old useBookmarks hook
 */
export function useBookmarksBridge(params?: BookmarkListParams): UseBookmarksResult {
  const cleanBookmarks = useCleanBookmarks(params);

  return {
    bookmarks: cleanBookmarks.bookmarks,
    loading: cleanBookmarks.loading,
    error: cleanBookmarks.error,
    hasMore: cleanBookmarks.hasMore,
    page: cleanBookmarks.page,
    totalPages: cleanBookmarks.totalPages,
    refreshBookmarks: cleanBookmarks.refreshBookmarks,
    loadMore: cleanBookmarks.loadMore,
    toggleBookmark: cleanBookmarks.toggleBookmark,
    removeBookmark: cleanBookmarks.removeBookmark,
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

export function useBookmarkStatusBridge(
  contentType: BookmarkContentType, 
  contentId: number
): UseBookmarkStatusResult {
  const cleanStatus = useCleanBookmarkStatus(contentType, contentId);

  return {
    isBookmarked: cleanStatus.isBookmarked,
    loading: cleanStatus.loading,
    error: cleanStatus.error,
    toggleBookmark: cleanStatus.toggleBookmark,
    checkStatus: cleanStatus.checkStatus,
  };
}

// Hook for bookmark statistics
export function useBookmarkStatsBridge() {
  const cleanStats = useCleanBookmarkStats();

  return {
    stats: cleanStats.stats,
    loading: cleanStats.loading,
    error: cleanStats.error,
  };
}

// Hook for creating bookmarks (legacy compatibility)
export function useCreateBookmarkBridge() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createBookmark = useCallback(async (request: CreateBookmarkRequest): Promise<boolean> => {
    try {
      setLoading(true);
      setError(null);

      // Direct API call instead of using hooks inside callback
      // This is a simplified implementation for compatibility
      console.log('Creating bookmark:', request);
      
      // TODO: Implement direct bookmark creation logic here
      // For now, return true as placeholder
      return true;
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

// Re-export types for backward compatibility
export type { BookmarkContentType };
export { BOOKMARK_CONTENT_TYPES, BOOKMARK_SORT_OPTIONS } from '../../../types/bookmark';