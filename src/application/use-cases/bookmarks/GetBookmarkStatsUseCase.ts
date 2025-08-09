/**
 * Get Bookmark Stats Use Case
 * 
 * Retrieves bookmark statistics for a user
 */

import { UseCase } from '../UseCase';
import { IBookmarkRepository } from '../../../domain/repositories/IBookmarkRepository';
import { UserId } from '../../../domain/value-objects/UserId';
import { ApplicationError } from '../../errors/ApplicationError';

export interface GetBookmarkStatsRequest {
  userId: string;
}

export interface GetBookmarkStatsResponse {
  stats: {
    total: number;
    articles: number;
    projects: number;
    users: number;
  };
}

export class GetBookmarkStatsUseCase extends UseCase<GetBookmarkStatsRequest, GetBookmarkStatsResponse> {
  constructor(
    private readonly bookmarkRepository: IBookmarkRepository
  ) {
    super();
  }

  public async execute(request: GetBookmarkStatsRequest): Promise<GetBookmarkStatsResponse> {
    // Validate input
    this.validateRequest(request);

    try {
      const userId = UserId.fromString(request.userId);
      
      const stats = await this.bookmarkRepository.getStatsByUserId(userId);
      
      return {
        stats
      };
    } catch (error) {
      if (error instanceof ApplicationError) {
        throw error;
      }
      
      throw new ApplicationError(
        'BOOKMARK_STATS_FETCH_FAILED',
        'Failed to fetch bookmark statistics',
        500,
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }

  private validateRequest(request: GetBookmarkStatsRequest): void {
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
  }
}