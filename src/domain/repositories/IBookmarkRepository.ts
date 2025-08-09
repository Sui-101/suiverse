/**
 * Bookmark Repository Interface
 * 
 * Defines the contract for persisting and retrieving bookmarks
 */

import { Bookmark, BookmarkContentType, BookmarkCollection } from '../entities/Bookmark';
import { UserId } from '../value-objects/UserId';

export interface BookmarkSearchParams {
  page?: number;
  size?: number;
  contentType?: BookmarkContentType;
  sortBy?: 'created_at' | 'content_type';
  sortOrder?: 'asc' | 'desc';
}

export interface BookmarkPageResult {
  bookmarks: Bookmark[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
  hasMore: boolean;
}

export interface IBookmarkRepository {
  /**
   * Save a bookmark
   */
  save(bookmark: Bookmark): Promise<void>;

  /**
   * Find bookmark by user and content
   */
  findByUserAndContent(
    userId: UserId,
    contentType: BookmarkContentType,
    contentId: number
  ): Promise<Bookmark | null>;

  /**
   * Find all bookmarks for a user with pagination
   */
  findByUserId(userId: UserId, params?: BookmarkSearchParams): Promise<BookmarkPageResult>;

  /**
   * Check if content is bookmarked by user
   */
  isBookmarked(
    userId: UserId,
    contentType: BookmarkContentType,
    contentId: number
  ): Promise<boolean>;

  /**
   * Remove bookmark
   */
  remove(bookmark: Bookmark): Promise<void>;

  /**
   * Remove bookmark by user and content
   */
  removeByUserAndContent(
    userId: UserId,
    contentType: BookmarkContentType,
    contentId: number
  ): Promise<void>;

  /**
   * Get bookmark collection for user
   */
  getCollectionByUserId(userId: UserId): Promise<BookmarkCollection>;

  /**
   * Count bookmarks by user
   */
  countByUserId(userId: UserId): Promise<number>;

  /**
   * Count bookmarks by user and content type
   */
  countByUserIdAndContentType(
    userId: UserId,
    contentType: BookmarkContentType
  ): Promise<number>;

  /**
   * Get bookmark statistics for user
   */
  getStatsByUserId(userId: UserId): Promise<{
    total: number;
    articles: number;
    projects: number;
    users: number;
  }>;
}