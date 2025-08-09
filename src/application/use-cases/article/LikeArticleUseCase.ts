/**
 * Like Article Use Case
 * 
 * Handles the business logic for liking/unliking articles
 */

import { IArticleRepository } from '../../../domain/repositories/IArticleRepository';
import { UserId } from '../../../domain/value-objects/UserId';

export interface LikeArticleRequest {
  articleId: string;
  userId: string;
  shouldLike: boolean; // true to like, false to unlike
}

export interface LikeArticleResponse {
  success: boolean;
  newLikeCount?: number;
  errors?: string[];
}

export class LikeArticleUseCase {
  constructor(
    private readonly articleRepository: IArticleRepository
  ) {}

  public async execute(request: LikeArticleRequest): Promise<LikeArticleResponse> {
    try {
      // Validate input
      if (!request.articleId?.trim()) {
        return {
          success: false,
          errors: ['Article ID is required']
        };
      }

      if (!request.userId?.trim()) {
        return {
          success: false,
          errors: ['User ID is required']
        };
      }

      // Find article
      const article = await this.articleRepository.findById(request.articleId);
      if (!article) {
        return {
          success: false,
          errors: ['Article not found']
        };
      }

      // Check if article is published
      if (!article.isPublished()) {
        return {
          success: false,
          errors: ['Only published articles can be liked']
        };
      }

      const userId = UserId.fromString(request.userId);

      // Apply like/unlike action
      if (request.shouldLike) {
        article.like(userId);
      } else {
        article.unlike();
      }

      // Save article with updated like count
      await this.articleRepository.save(article);

      return {
        success: true,
        newLikeCount: article.likeCount
      };

    } catch (error) {
      return {
        success: false,
        errors: [error instanceof Error ? error.message : 'Failed to update article like status']
      };
    }
  }
}