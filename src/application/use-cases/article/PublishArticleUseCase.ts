/**
 * Publish Article Use Case
 * 
 * Handles the business logic for publishing articles
 */

import { IArticleRepository } from '../../../domain/repositories/IArticleRepository';
import { UserId } from '../../../domain/value-objects/UserId';

export interface PublishArticleRequest {
  articleId: string;
  userId: string;
}

export interface PublishArticleResponse {
  success: boolean;
  errors?: string[];
}

export class PublishArticleUseCase {
  constructor(
    private readonly articleRepository: IArticleRepository
  ) {}

  public async execute(request: PublishArticleRequest): Promise<PublishArticleResponse> {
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

      // Check permissions
      const userId = UserId.fromString(request.userId);
      if (!article.canBeEditedBy(userId)) {
        return {
          success: false,
          errors: ['You do not have permission to publish this article']
        };
      }

      // Check if article can be published
      if (!article.canBePublished()) {
        return {
          success: false,
          errors: ['Article cannot be published in its current state']
        };
      }

      // Validate for publication
      const validationResult = article.validateForPublication();
      if (!validationResult.isValid) {
        return {
          success: false,
          errors: validationResult.errors
        };
      }

      // Publish article
      article.publish();

      // Save published article
      await this.articleRepository.save(article);

      return {
        success: true
      };

    } catch (error) {
      return {
        success: false,
        errors: [error instanceof Error ? error.message : 'Failed to publish article']
      };
    }
  }
}