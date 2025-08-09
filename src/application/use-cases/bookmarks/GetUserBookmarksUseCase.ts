/**
 * Get User Bookmarks Use Case
 * 
 * Retrieves user bookmarks with pagination and filtering
 */

import { UseCase } from '../UseCase';
import { Bookmark, BookmarkContentType } from '../../../domain/entities/Bookmark';
import { IBookmarkRepository, BookmarkSearchParams } from '../../../domain/repositories/IBookmarkRepository';
import { UserId } from '../../../domain/value-objects/UserId';
import { ApplicationError } from '../../errors/ApplicationError';

export interface GetUserBookmarksRequest {
  userId: string;
  page?: number;
  size?: number;
  contentType?: BookmarkContentType;
  sortBy?: 'created_at' | 'content_type';
  sortOrder?: 'asc' | 'desc';
}

export interface GetUserBookmarksResponse {
  bookmarks: {
    id: string;
    userId: string;
    contentType: BookmarkContentType;
    contentId: number;
    createdAt: Date;
    isActive: boolean;
  }[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalCount: number;
    hasMore: boolean;
  };
}

export class GetUserBookmarksUseCase extends UseCase<GetUserBookmarksRequest, GetUserBookmarksResponse> {
  constructor(
    private readonly bookmarkRepository: IBookmarkRepository
  ) {
    super();
  }

  public async execute(request: GetUserBookmarksRequest): Promise<GetUserBookmarksResponse> {
    // Validate input
    this.validateRequest(request);

    try {
      const userId = UserId.fromString(request.userId);
      
      const searchParams: BookmarkSearchParams = {
        page: request.page || 1,
        size: request.size || 10,
        contentType: request.contentType,
        sortBy: request.sortBy || 'created_at',
        sortOrder: request.sortOrder || 'desc'
      };

      const result = await this.bookmarkRepository.findByUserId(userId, searchParams);
      
      return {
        bookmarks: result.bookmarks.map(bookmark => ({
          id: bookmark.id,
          userId: bookmark.userId.value,
          contentType: bookmark.contentReference.type,
          contentId: bookmark.contentReference.id,
          createdAt: bookmark.createdAt,
          isActive: bookmark.isActive
        })),
        pagination: {
          currentPage: result.currentPage,
          totalPages: result.totalPages,
          totalCount: result.totalCount,
          hasMore: result.hasMore
        }
      };
    } catch (error) {
      if (error instanceof ApplicationError) {
        throw error;
      }
      
      throw new ApplicationError(
        'BOOKMARKS_FETCH_FAILED',
        'Failed to fetch user bookmarks',
        500,
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }

  private validateRequest(request: GetUserBookmarksRequest): void {
    if (!request.userId) {
      throw new ApplicationError(
        'INVALID_REQUEST',
        'User ID is required',
        400
      );
    }

    if (typeof request.userId !== 'string') {
      throw new ApplicationError(
        'INVALID_REQUEST',
        'User ID must be a string',
        400
      );
    }

    if (request.page !== undefined && (request.page < 1 || !Number.isInteger(request.page))) {
      throw new ApplicationError(
        'INVALID_REQUEST',
        'Page must be a positive integer',
        400
      );
    }

    if (request.size !== undefined && (request.size < 1 || request.size > 100 || !Number.isInteger(request.size))) {
      throw new ApplicationError(
        'INVALID_REQUEST',
        'Size must be an integer between 1 and 100',
        400
      );
    }

    if (request.contentType && !['article', 'project', 'user'].includes(request.contentType)) {
      throw new ApplicationError(
        'INVALID_REQUEST',
        'Content type must be article, project, or user',
        400
      );
    }
  }
}