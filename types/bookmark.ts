/**
 * Bookmark System Types
 * 
 * Type definitions for the bookmark system introduced in API v1.1.0
 */

import { ArticleResponse } from './article';
import { UserBriefResponse } from './user';
import { OrganizationResponse } from './organization';

export type BookmarkContentType = 'article' | 'project' | 'user';

export interface Bookmark {
  id: number;
  user_id: number;
  content_type: BookmarkContentType;
  content_id: number;
  created_at: string;
  // Content details populated based on content_type
  article?: ArticleResponse;
  project?: OrganizationResponse;
  user?: UserBriefResponse;
}

export interface CreateBookmarkRequest {
  content_type: BookmarkContentType;
  content_id: number;
}

export interface BookmarkToggleResponse {
  bookmarked: boolean;
  message: string;
}

export interface BookmarkStatusResponse {
  bookmarked: boolean;
}

export interface BookmarkListParams {
  page?: number;
  size?: number;
  content_type?: BookmarkContentType;
}

export interface BookmarkListResponse {
  bookmarks: Bookmark[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

// Helper types for bookmark actions
export interface BookmarkAction {
  type: 'add' | 'remove' | 'toggle';
  content_type: BookmarkContentType;
  content_id: number;
}

// Bookmark statistics
export interface BookmarkStats {
  total_bookmarks: number;
  articles_bookmarked: number;
  projects_bookmarked: number;
  users_bookmarked: number;
}

// UI-specific types
export interface BookmarkButtonProps {
  contentType: BookmarkContentType;
  contentId: number;
  initialBookmarked?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'icon' | 'button' | 'text';
  onToggle?: (bookmarked: boolean) => void;
}

export interface BookmarkListProps {
  contentType?: BookmarkContentType;
  showContentDetails?: boolean;
  itemsPerPage?: number;
  onBookmarkToggle?: (bookmark: Bookmark, bookmarked: boolean) => void;
}

// Content type metadata for UI
export const BOOKMARK_CONTENT_TYPES = {
  article: {
    label: 'Article',
    icon: '📄',
    color: 'blue',
  },
  project: {
    label: 'Project',
    icon: '🚀',
    color: 'green',
  },
  user: {
    label: 'User',
    icon: '👤',
    color: 'purple',
  },
} as const;

// Bookmark sorting options
export const BOOKMARK_SORT_OPTIONS = [
  { value: 'created_at_desc', label: 'Recently Added' },
  { value: 'created_at_asc', label: 'Oldest First' },
  { value: 'content_type', label: 'Content Type' },
] as const;