/**
 * Create Article Use Case
 * 
 * Handles the business logic for creating new articles
 */

import { IArticleRepository } from '../../../domain/repositories/IArticleRepository';
import { Article, ArticleType, ArticleLanguage } from '../../../domain/entities/Article';
import { UserId } from '../../../domain/value-objects/UserId';
import { ValidationResult } from '../../../domain/value-objects/ValidationResult';

export interface CreateArticleRequest {
  registrarId: string;
  title: string;
  url: string;
  type?: ArticleType;
  content?: string;
  description?: string;
  language?: ArticleLanguage;
  authors?: Array<{
    username: string;
    name?: string;
    profileImage?: string;
    socialMedia?: {
      twitter?: string;
      github?: string;
    };
  }>;
  categories?: Array<{
    id: number;
    name: string;
    type: string;
  }>;
  tags?: string[];
  image?: {
    url: string;
    alt?: string;
    width?: number;
    height?: number;
  };
}

export interface CreateArticleResponse {
  success: boolean;
  articleId?: string;
  errors?: string[];
}

export class CreateArticleUseCase {
  constructor(
    private readonly articleRepository: IArticleRepository
  ) {}

  public async execute(request: CreateArticleRequest): Promise<CreateArticleResponse> {
    try {
      // Validate input
      const validationResult = this.validateInput(request);
      if (!validationResult.isValid) {
        return {
          success: false,
          errors: validationResult.errors
        };
      }

      // Check if URL already exists
      const urlExists = await this.articleRepository.existsByUrl(request.url);
      if (urlExists) {
        return {
          success: false,
          errors: ['An article with this URL already exists']
        };
      }

      // Create article entity
      const registrarId = UserId.fromString(request.registrarId);
      const article = Article.create(
        registrarId,
        request.title,
        request.url,
        request.type || 'external',
        {
          content: request.content,
          description: request.description,
          language: request.language || 'en',
          authors: request.authors || [],
          categories: request.categories || [],
          tags: request.tags || [],
          image: request.image || null
        }
      );

      // Validate article for creation
      const articleValidation = article.validateForPublication();
      if (!articleValidation.isValid) {
        return {
          success: false,
          errors: articleValidation.errors
        };
      }

      // Save article
      await this.articleRepository.save(article);

      return {
        success: true,
        articleId: article.id
      };

    } catch (error) {
      return {
        success: false,
        errors: [error instanceof Error ? error.message : 'Failed to create article']
      };
    }
  }

  private validateInput(request: CreateArticleRequest): ValidationResult {
    const errors: string[] = [];

    if (!request.registrarId?.trim()) {
      errors.push('Registrar ID is required');
    }

    if (!request.title?.trim()) {
      errors.push('Title is required');
    }

    if (!request.url?.trim()) {
      errors.push('URL is required');
    }

    // Validate URL format
    if (request.url) {
      try {
        new URL(request.url);
      } catch {
        errors.push('Invalid URL format');
      }
    }

    // Validate type
    if (request.type && !['external', 'original'].includes(request.type)) {
      errors.push('Invalid article type');
    }

    // Validate language
    if (request.language && !['en', 'ko', 'ja', 'zh'].includes(request.language)) {
      errors.push('Invalid language');
    }

    return errors.length === 0 
      ? ValidationResult.valid() 
      : ValidationResult.invalid(errors);
  }
}