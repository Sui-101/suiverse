/**
 * Bookmark Service Interface
 * 
 * Defines the contract for bookmark operations with backend
 */

import { BookmarkContentType } from '../../domain/entities/Bookmark';

export interface BookmarkDto {
  id: number;
  user_id: number;
  content_type: BookmarkContentType;
  content_id: number;
  created_at: string;
  article?: any;
  project?: any;
  user?: any;
}

export interface CreateBookmarkDto {
  content_type: BookmarkContentType;
  content_id: number;
}

export interface BookmarkToggleResponseDto {
  bookmarked: boolean;
  message: string;
}

export interface BookmarkStatusResponseDto {
  bookmarked: boolean;
}

export interface BookmarkListParamsDto {
  page?: number;
  size?: number;
  content_type?: BookmarkContentType;
}

export interface BookmarkListResponseDto {
  bookmarks: BookmarkDto[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

export interface IBookmarkService {
  /**
   * Get user bookmarks from backend
   */
  getUserBookmarks(userId: string, params?: BookmarkListParamsDto): Promise<BookmarkDto[]>;

  /**
   * Create bookmark on backend
   */
  createBookmark(userId: string, request: CreateBookmarkDto): Promise<BookmarkDto>;

  /**
   * Toggle bookmark status on backend
   */
  toggleBookmark(userId: string, request: CreateBookmarkDto): Promise<BookmarkToggleResponseDto>;

  /**
   * Remove bookmark from backend
   */
  removeBookmark(userId: string, contentType: BookmarkContentType, contentId: number): Promise<void>;

  /**
   * Check bookmark status on backend
   */
  checkBookmarkStatus(userId: string, contentType: BookmarkContentType, contentId: number): Promise<BookmarkStatusResponseDto>;

  /**
   * Validate bookmark data before sending to backend
   */
  validateBookmarkData(data: CreateBookmarkDto): { isValid: boolean; errors: string[] };
}