/**
 * Get Article List Use Case
 * 
 * Handles the business logic for retrieving paginated article lists
 */

import { IArticleRepository, ArticleSearchParams, ArticlePageResult } from '../../../domain/repositories/IArticleRepository';
import { ArticleStatus, ArticleType, ArticleLanguage } from '../../../domain/entities/Article';

export interface GetArticleListRequest {
  query?: string;
  status?: ArticleStatus;
  type?: ArticleType;
  language?: ArticleLanguage;
  authorUsername?: string;
  categoryId?: number;
  tags?: string[];
  page?: number;
  size?: number;
  sortBy?: 'created_at' | 'updated_at' | 'published_at' | 'like_count' | 'view_count' | 'title';
  sortOrder?: 'asc' | 'desc';
  dateFrom?: Date;
  dateTo?: Date;
}

export interface GetArticleListResponse {
  success: boolean;
  result?: ArticlePageResult;
  errors?: string[];
}

export class GetArticleListUseCase {
  constructor(
    private readonly articleRepository: IArticleRepository
  ) {}

  public async execute(request: GetArticleListRequest): Promise<GetArticleListResponse> {
    try {
      // Validate input
      const validationErrors = this.validateInput(request);
      if (validationErrors.length > 0) {
        return {
          success: false,
          errors: validationErrors
        };
      }

      // Build search parameters
      const searchParams: ArticleSearchParams = {
        query: request.query,
        status: request.status,
        type: request.type,
        language: request.language,
        authorUsername: request.authorUsername,
        categoryId: request.categoryId,
        tags: request.tags,
        page: request.page || 1,
        size: Math.min(request.size || 20, 100), // Limit to 100 items per page
        sortBy: request.sortBy || 'created_at',
        sortOrder: request.sortOrder || 'desc',
        dateFrom: request.dateFrom,
        dateTo: request.dateTo
      };

      // Get articles
      const result = await this.articleRepository.findWithParams(searchParams);

      return {
        success: true,
        result
      };

    } catch (error) {
      return {
        success: false,
        errors: [error instanceof Error ? error.message : 'Failed to retrieve articles']
      };
    }
  }

  private validateInput(request: GetArticleListRequest): string[] {
    const errors: string[] = [];

    // Validate page
    if (request.page !== undefined && (request.page < 1 || !Number.isInteger(request.page))) {
      errors.push('Page must be a positive integer');
    }

    // Validate size
    if (request.size !== undefined && (request.size < 1 || request.size > 100 || !Number.isInteger(request.size))) {
      errors.push('Size must be an integer between 1 and 100');
    }

    // Validate status
    if (request.status && !['draft', 'published', 'archived'].includes(request.status)) {
      errors.push('Invalid status');
    }

    // Validate type
    if (request.type && !['external', 'original'].includes(request.type)) {
      errors.push('Invalid type');
    }

    // Validate language
    if (request.language && !['en', 'ko', 'ja', 'zh'].includes(request.language)) {
      errors.push('Invalid language');
    }

    // Validate sortBy
    if (request.sortBy && !['created_at', 'updated_at', 'published_at', 'like_count', 'view_count', 'title'].includes(request.sortBy)) {
      errors.push('Invalid sortBy field');
    }

    // Validate sortOrder
    if (request.sortOrder && !['asc', 'desc'].includes(request.sortOrder)) {
      errors.push('Invalid sortOrder');
    }

    // Validate date range
    if (request.dateFrom && request.dateTo && request.dateFrom > request.dateTo) {
      errors.push('dateFrom must be before dateTo');
    }

    return errors;
  }
}