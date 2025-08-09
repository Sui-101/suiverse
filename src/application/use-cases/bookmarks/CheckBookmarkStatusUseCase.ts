/**
 * Check Bookmark Status Use Case
 * 
 * Checks if content is bookmarked by user
 */

import { UseCase } from '../UseCase';
import { BookmarkContentType } from '../../../domain/entities/Bookmark';
import { IBookmarkRepository } from '../../../domain/repositories/IBookmarkRepository';
import { UserId } from '../../../domain/value-objects/UserId';
import { ApplicationError } from '../../errors/ApplicationError';

export interface CheckBookmarkStatusRequest {
  userId: string;
  contentType: BookmarkContentType;
  contentId: number;
}

export interface CheckBookmarkStatusResponse {
  bookmarked: boolean;
  bookmark?: {
    id: string;
    createdAt: Date;
  };
}

export class CheckBookmarkStatusUseCase extends UseCase<CheckBookmarkStatusRequest, CheckBookmarkStatusResponse> {
  constructor(
    private readonly bookmarkRepository: IBookmarkRepository
  ) {
    super();
  }

  public async execute(request: CheckBookmarkStatusRequest): Promise<CheckBookmarkStatusResponse> {
    // Validate input
    this.validateRequest(request);

    try {
      const userId = UserId.fromString(request.userId);
      
      const bookmark = await this.bookmarkRepository.findByUserAndContent(
        userId,
        request.contentType,
        request.contentId
      );

      if (bookmark && bookmark.isActive) {
        return {
          bookmarked: true,
          bookmark: {
            id: bookmark.id,
            createdAt: bookmark.createdAt
          }
        };
      }

      return {
        bookmarked: false
      };
    } catch (error) {
      if (error instanceof ApplicationError) {
        throw error;
      }
      
      throw new ApplicationError(
        'BOOKMARK_STATUS_CHECK_FAILED',
        'Failed to check bookmark status',
        500,
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }

  private validateRequest(request: CheckBookmarkStatusRequest): void {
    if (!request.userId) {
      throw new ApplicationError(
        'INVALID_REQUEST',
        'User ID is required',
        400
      );
    }

    if (!request.contentType) {
      throw new ApplicationError(
        'INVALID_REQUEST',
        'Content type is required',
        400
      );
    }

    if (!['article', 'project', 'user'].includes(request.contentType)) {
      throw new ApplicationError(
        'INVALID_REQUEST',
        'Content type must be article, project, or user',
        400
      );
    }

    if (!request.contentId || !Number.isInteger(request.contentId) || request.contentId <= 0) {
      throw new ApplicationError(
        'INVALID_REQUEST',
        'Content ID must be a positive integer',
        400
      );
    }
  }
}