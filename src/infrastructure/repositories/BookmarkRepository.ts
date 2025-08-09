/**
 * Bookmark Repository Implementation
 * 
 * Manages bookmarks using API and local storage caching
 */

import { IBookmarkRepository, BookmarkSearchParams, BookmarkPageResult } from '../../domain/repositories/IBookmarkRepository';
import { Bookmark, BookmarkContentType, BookmarkCollection, ContentReference } from '../../domain/entities/Bookmark';
import { UserId } from '../../domain/value-objects/UserId';
import { IBookmarkService } from '../../application/ports/output/IBookmarkService';

export class BookmarkRepository implements IBookmarkRepository {
  private readonly CACHE_KEY = 'bookmarks_cache';
  private readonly CACHE_EXPIRY_MS = 2 * 60 * 1000; // 2 minutes

  constructor(
    private readonly bookmarkService: IBookmarkService
  ) {}

  public async save(bookmark: Bookmark): Promise<void> {
    try {
      if (bookmark.isActive) {
        // Create new bookmark
        await this.bookmarkService.createBookmark(
          bookmark.userId.value,
          {
            content_type: bookmark.contentReference.type,
            content_id: bookmark.contentReference.id
          }
        );
      } else {
        // Remove bookmark
        await this.bookmarkService.removeBookmark(
          bookmark.userId.value,
          bookmark.contentReference.type,
          bookmark.contentReference.id
        );
      }

      // Update cache
      this.invalidateCache(bookmark.userId);
    } catch (error) {
      throw new Error(`Failed to save bookmark: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  public async findByUserAndContent(
    userId: UserId,
    contentType: BookmarkContentType,
    contentId: number
  ): Promise<Bookmark | null> {
    try {
      // Try cache first
      const cached = this.getCachedBookmarks(userId);
      if (cached) {
        return cached.findByContent(contentType, contentId);
      }

      // Check with backend
      const status = await this.bookmarkService.checkBookmarkStatus(
        userId.value,
        contentType,
        contentId
      );

      if (status.bookmarked) {
        // Create bookmark entity
        const contentRef = ContentReference.create(contentType, contentId);
        return Bookmark.fromPersistence({
          id: `${contentType}_${contentId}_${userId.value}`,
          userId: userId.value,
          contentType,
          contentId,
          createdAt: new Date(),
          isActive: true
        });
      }

      return null;
    } catch (error) {
      console.error('Error finding bookmark:', error);
      return null;
    }
  }

  public async findByUserId(userId: UserId, params?: BookmarkSearchParams): Promise<BookmarkPageResult> {
    try {
      const dtos = await this.bookmarkService.getUserBookmarks(
        userId.value,
        {
          page: params?.page,
          size: params?.size,
          content_type: params?.contentType
        }
      );

      // Convert DTOs to domain entities
      const bookmarks = dtos.map(dto => 
        Bookmark.fromPersistence({
          id: dto.id.toString(),
          userId: userId.value,
          contentType: dto.content_type,
          contentId: dto.content_id,
          createdAt: new Date(dto.created_at),
          isActive: true
        })
      );

      // Cache the results
      this.cacheBookmarks(userId, BookmarkCollection.create(bookmarks));

      return {
        bookmarks,
        totalCount: dtos.length, // Would need proper total from API
        currentPage: params?.page || 1,
        totalPages: Math.ceil(dtos.length / (params?.size || 10)),
        hasMore: false // Would need proper pagination info from API
      };
    } catch (error) {
      throw new Error(`Failed to find bookmarks: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  public async isBookmarked(
    userId: UserId,
    contentType: BookmarkContentType,
    contentId: number
  ): Promise<boolean> {
    try {
      const bookmark = await this.findByUserAndContent(userId, contentType, contentId);
      return bookmark !== null && bookmark.isActive;
    } catch (error) {
      console.error('Error checking bookmark status:', error);
      return false;
    }
  }

  public async remove(bookmark: Bookmark): Promise<void> {
    try {
      await this.bookmarkService.removeBookmark(
        bookmark.userId.value,
        bookmark.contentReference.type,
        bookmark.contentReference.id
      );

      // Mark as inactive
      bookmark.remove();

      // Update cache
      this.invalidateCache(bookmark.userId);
    } catch (error) {
      throw new Error(`Failed to remove bookmark: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  public async removeByUserAndContent(
    userId: UserId,
    contentType: BookmarkContentType,
    contentId: number
  ): Promise<void> {
    try {
      await this.bookmarkService.removeBookmark(userId.value, contentType, contentId);
      this.invalidateCache(userId);
    } catch (error) {
      throw new Error(`Failed to remove bookmark: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  public async getCollectionByUserId(userId: UserId): Promise<BookmarkCollection> {
    try {
      // Try cache first
      const cached = this.getCachedBookmarks(userId);
      if (cached) {
        return cached;
      }

      // Fetch from backend
      const result = await this.findByUserId(userId);
      const collection = BookmarkCollection.create(result.bookmarks);
      
      // Cache the collection
      this.cacheBookmarks(userId, collection);
      
      return collection;
    } catch (error) {
      console.error('Error getting bookmark collection:', error);
      return BookmarkCollection.create();
    }
  }

  public async countByUserId(userId: UserId): Promise<number> {
    try {
      const collection = await this.getCollectionByUserId(userId);
      return collection.count();
    } catch (error) {
      console.error('Error counting bookmarks:', error);
      return 0;
    }
  }

  public async countByUserIdAndContentType(
    userId: UserId,
    contentType: BookmarkContentType
  ): Promise<number> {
    try {
      const collection = await this.getCollectionByUserId(userId);
      return collection.countByType(contentType);
    } catch (error) {
      console.error('Error counting bookmarks by type:', error);
      return 0;
    }
  }

  public async getStatsByUserId(userId: UserId): Promise<{
    total: number;
    articles: number;
    projects: number;
    users: number;
  }> {
    try {
      const collection = await this.getCollectionByUserId(userId);
      return collection.getStats();
    } catch (error) {
      console.error('Error getting bookmark stats:', error);
      return {
        total: 0,
        articles: 0,
        projects: 0,
        users: 0
      };
    }
  }

  private cacheBookmarks(userId: UserId, collection: BookmarkCollection): void {
    if (typeof window === 'undefined') return;

    try {
      const cacheData = {
        bookmarks: collection.getAll().map(b => b.toPersistence()),
        timestamp: Date.now()
      };
      
      const cacheKey = `${this.CACHE_KEY}_${userId.value}`;
      localStorage.setItem(cacheKey, JSON.stringify(cacheData));
    } catch (error) {
      console.warn('Failed to cache bookmarks:', error);
    }
  }

  private getCachedBookmarks(userId: UserId): BookmarkCollection | null {
    if (typeof window === 'undefined') return null;

    try {
      const cacheKey = `${this.CACHE_KEY}_${userId.value}`;
      const cached = localStorage.getItem(cacheKey);
      
      if (!cached) return null;

      const cacheData = JSON.parse(cached);
      const isExpired = Date.now() - cacheData.timestamp > this.CACHE_EXPIRY_MS;
      
      if (isExpired) {
        localStorage.removeItem(cacheKey);
        return null;
      }

      const bookmarks = cacheData.bookmarks.map((data: any) => 
        Bookmark.fromPersistence({
          ...data,
          createdAt: new Date(data.createdAt)
        })
      );

      return BookmarkCollection.create(bookmarks);
    } catch (error) {
      console.warn('Failed to get cached bookmarks:', error);
      return null;
    }
  }

  private invalidateCache(userId: UserId): void {
    if (typeof window === 'undefined') return;

    try {
      const cacheKey = `${this.CACHE_KEY}_${userId.value}`;
      localStorage.removeItem(cacheKey);
    } catch (error) {
      console.warn('Failed to invalidate bookmark cache:', error);
    }
  }
}