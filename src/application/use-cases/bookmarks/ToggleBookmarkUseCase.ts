/**
 * Toggle Bookmark Use Case
 * 
 * Toggles bookmark status for a piece of content
 */

import { UseCase } from '../UseCase';
import { Bookmark, BookmarkContentType, ContentReference } from '../../../domain/entities/Bookmark';
import { IBookmarkRepository } from '../../../domain/repositories/IBookmarkRepository';
import { UserId } from '../../../domain/value-objects/UserId';
import { ApplicationError } from '../../errors/ApplicationError';

export interface ToggleBookmarkRequest {
  userId: string;
  contentType: BookmarkContentType;
  contentId: number;
}

export interface ToggleBookmarkResponse {
  bookmarked: boolean;
  bookmark?: {
    id: string;
    userId: string;
    contentType: BookmarkContentType;
    contentId: number;
    createdAt: Date;
  };
  message: string;
}

export class ToggleBookmarkUseCase extends UseCase<ToggleBookmarkRequest, ToggleBookmarkResponse> {
  constructor(
    private readonly bookmarkRepository: IBookmarkRepository
  ) {
    super();
  }

  public async execute(request: ToggleBookmarkRequest): Promise<ToggleBookmarkResponse> {
    // Validate input
    this.validateRequest(request);

    try {
      const userId = UserId.fromString(request.userId);
      
      // Check if bookmark already exists
      const existingBookmark = await this.bookmarkRepository.findByUserAndContent(
        userId,
        request.contentType,
        request.contentId
      );

      if (existingBookmark && existingBookmark.isActive) {
        // Remove bookmark
        existingBookmark.remove();
        await this.bookmarkRepository.save(existingBookmark);
        
        return {
          bookmarked: false,
          message: 'Bookmark removed successfully'
        };
      } else {
        // Create new bookmark
        const contentRef = ContentReference.create(request.contentType, request.contentId);
        const newBookmark = Bookmark.create(userId, contentRef);
        
        await this.bookmarkRepository.save(newBookmark);
        
        return {
          bookmarked: true,
          bookmark: {
            id: newBookmark.id,
            userId: newBookmark.userId.value,
            contentType: newBookmark.contentReference.type,
            contentId: newBookmark.contentReference.id,
            createdAt: newBookmark.createdAt
          },
          message: 'Bookmark added successfully'
        };
      }
    } catch (error) {
      if (error instanceof ApplicationError) {
        throw error;
      }
      
      throw new ApplicationError(
        'BOOKMARK_TOGGLE_FAILED',
        'Failed to toggle bookmark',
        500,
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }

  private validateRequest(request: ToggleBookmarkRequest): void {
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