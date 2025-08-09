/**
 * Get Article Use Case
 * 
 * Handles the business logic for retrieving articles with view tracking
 */

import { IArticleRepository } from '../../../domain/repositories/IArticleRepository';
import { Article } from '../../../domain/entities/Article';

export interface GetArticleRequest {
  articleId: string;
  incrementView?: boolean;
}

export interface GetArticleResponse {
  success: boolean;
  article?: Article;
  errors?: string[];
}

export class GetArticleUseCase {
  constructor(
    private readonly articleRepository: IArticleRepository
  ) {}

  public async execute(request: GetArticleRequest): Promise<GetArticleResponse> {
    try {
      // Validate input
      if (!request.articleId?.trim()) {
        return {
          success: false,
          errors: ['Article ID is required']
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

      // Increment view count if requested
      if (request.incrementView) {
        article.incrementViewCount();
        await this.articleRepository.save(article);
      }

      return {
        success: true,
        article
      };

    } catch (error) {
      return {
        success: false,
        errors: [error instanceof Error ? error.message : 'Failed to retrieve article']
      };
    }
  }
}