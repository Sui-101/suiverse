/**
 * Update Article Use Case
 * 
 * Handles the business logic for updating existing articles
 */

import { IArticleRepository } from '../../../domain/repositories/IArticleRepository';
import { Article, ArticleLanguage } from '../../../domain/entities/Article';
import { UserId } from '../../../domain/value-objects/UserId';
import { ValidationResult } from '../../../domain/value-objects/ValidationResult';

export interface UpdateArticleRequest {
  articleId: string;
  userId: string;
  title?: string;
  url?: string;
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
  } | null;
}

export interface UpdateArticleResponse {
  success: boolean;
  errors?: string[];
}

export class UpdateArticleUseCase {
  constructor(
    private readonly articleRepository: IArticleRepository
  ) {}

  public async execute(request: UpdateArticleRequest): Promise<UpdateArticleResponse> {
    try {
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
          errors: ['You do not have permission to edit this article']
        };
      }

      // Validate input
      const validationResult = this.validateInput(request);
      if (!validationResult.isValid) {
        return {
          success: false,
          errors: validationResult.errors
        };
      }

      // Check if URL is being changed and already exists
      if (request.url && request.url !== article.url.value) {
        const urlExists = await this.articleRepository.existsByUrl(request.url, request.articleId);
        if (urlExists) {
          return {
            success: false,
            errors: ['An article with this URL already exists']
          };
        }
      }

      // Apply updates
      if (request.title !== undefined) {
        article.updateTitle(request.title);
      }

      if (request.url !== undefined) {
        article.updateUrl(request.url);
      }

      if (request.content !== undefined) {
        article.updateContent(request.content);
      }

      if (request.description !== undefined) {
        article.updateDescription(request.description);
      }

      if (request.image !== undefined) {
        article.updateImage(request.image);
      }

      // Update authors
      if (request.authors !== undefined) {
        // Remove all existing authors
        const currentAuthors = [...article.authors];
        currentAuthors.forEach(author => {
          article.removeAuthor(author.username);
        });

        // Add new authors
        request.authors.forEach(author => {
          article.addAuthor(author);
        });
      }

      // Update categories
      if (request.categories !== undefined) {
        // Remove all existing categories
        const currentCategories = [...article.categories];
        currentCategories.forEach(category => {
          article.removeCategory(category.id);
        });

        // Add new categories
        request.categories.forEach(category => {
          article.addCategory(category);
        });
      }

      // Update tags
      if (request.tags !== undefined) {
        // Remove all existing tags
        const currentTags = [...article.tags];
        currentTags.forEach(tag => {
          article.removeTag(tag);
        });

        // Add new tags
        request.tags.forEach(tag => {
          article.addTag(tag);
        });
      }

      // Save updated article
      await this.articleRepository.save(article);

      return {
        success: true
      };

    } catch (error) {
      return {
        success: false,
        errors: [error instanceof Error ? error.message : 'Failed to update article']
      };
    }
  }

  private validateInput(request: UpdateArticleRequest): ValidationResult {
    const errors: string[] = [];

    if (!request.articleId?.trim()) {
      errors.push('Article ID is required');
    }

    if (!request.userId?.trim()) {
      errors.push('User ID is required');
    }

    // Validate URL format if provided
    if (request.url !== undefined && request.url.trim()) {
      try {
        new URL(request.url);
      } catch {
        errors.push('Invalid URL format');
      }
    }

    // Validate language if provided
    if (request.language && !['en', 'ko', 'ja', 'zh'].includes(request.language)) {
      errors.push('Invalid language');
    }

    return errors.length === 0 
      ? ValidationResult.valid() 
      : ValidationResult.invalid(errors);
  }
}