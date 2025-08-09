/**
 * Article Application Service
 * 
 * Orchestrates article operations and provides clean interface for UI components
 */

import { IArticleRepository } from '../../domain/repositories/IArticleRepository';
import { Article } from '../../domain/entities/Article';
import { CreateArticleUseCase, CreateArticleRequest, CreateArticleResponse } from '../use-cases/article/CreateArticleUseCase';
import { UpdateArticleUseCase, UpdateArticleRequest, UpdateArticleResponse } from '../use-cases/article/UpdateArticleUseCase';
import { PublishArticleUseCase, PublishArticleRequest, PublishArticleResponse } from '../use-cases/article/PublishArticleUseCase';
import { LikeArticleUseCase, LikeArticleRequest, LikeArticleResponse } from '../use-cases/article/LikeArticleUseCase';
import { GetArticleUseCase, GetArticleRequest, GetArticleResponse } from '../use-cases/article/GetArticleUseCase';
import { GetArticleListUseCase, GetArticleListRequest, GetArticleListResponse } from '../use-cases/article/GetArticleListUseCase';

export class ArticleService {
  private createArticleUseCase: CreateArticleUseCase;
  private updateArticleUseCase: UpdateArticleUseCase;
  private publishArticleUseCase: PublishArticleUseCase;
  private likeArticleUseCase: LikeArticleUseCase;
  private getArticleUseCase: GetArticleUseCase;
  private getArticleListUseCase: GetArticleListUseCase;

  constructor(
    private readonly articleRepository: IArticleRepository
  ) {
    this.createArticleUseCase = new CreateArticleUseCase(articleRepository);
    this.updateArticleUseCase = new UpdateArticleUseCase(articleRepository);
    this.publishArticleUseCase = new PublishArticleUseCase(articleRepository);
    this.likeArticleUseCase = new LikeArticleUseCase(articleRepository);
    this.getArticleUseCase = new GetArticleUseCase(articleRepository);
    this.getArticleListUseCase = new GetArticleListUseCase(articleRepository);
  }

  // Article CRUD Operations
  public async createArticle(request: CreateArticleRequest): Promise<CreateArticleResponse> {
    return await this.createArticleUseCase.execute(request);
  }

  public async updateArticle(request: UpdateArticleRequest): Promise<UpdateArticleResponse> {
    return await this.updateArticleUseCase.execute(request);
  }

  public async publishArticle(request: PublishArticleRequest): Promise<PublishArticleResponse> {
    return await this.publishArticleUseCase.execute(request);
  }

  public async getArticle(articleId: string, incrementView = false): Promise<GetArticleResponse> {
    return await this.getArticleUseCase.execute({ articleId, incrementView });
  }

  public async getArticleList(request: GetArticleListRequest): Promise<GetArticleListResponse> {
    return await this.getArticleListUseCase.execute(request);
  }

  // Article Interactions
  public async likeArticle(articleId: string, userId: string): Promise<LikeArticleResponse> {
    return await this.likeArticleUseCase.execute({
      articleId,
      userId,
      shouldLike: true
    });
  }

  public async unlikeArticle(articleId: string, userId: string): Promise<LikeArticleResponse> {
    return await this.likeArticleUseCase.execute({
      articleId,
      userId,
      shouldLike: false
    });
  }

  // Convenience Methods for Common Queries
  public async getFeaturedArticles(limit = 10): Promise<Article[]> {
    return await this.articleRepository.findFeatured(limit);
  }

  public async getTrendingArticles(timeframe: 'day' | 'week' | 'month' = 'week', limit = 10): Promise<Article[]> {
    return await this.articleRepository.findTrending(timeframe, limit);
  }

  public async getRecentArticles(limit = 10): Promise<Article[]> {
    return await this.articleRepository.findRecent(limit);
  }

  public async getArticlesByAuthor(username: string, page = 1, size = 20): Promise<GetArticleListResponse> {
    return await this.getArticleListUseCase.execute({
      authorUsername: username,
      page,
      size,
      status: 'published'
    });
  }

  public async getArticlesByCategory(categoryId: number, page = 1, size = 20): Promise<GetArticleListResponse> {
    return await this.getArticleListUseCase.execute({
      categoryId,
      page,
      size,
      status: 'published'
    });
  }

  public async getArticlesByTags(tags: string[], page = 1, size = 20): Promise<GetArticleListResponse> {
    return await this.getArticleListUseCase.execute({
      tags,
      page,
      size,
      status: 'published'
    });
  }

  public async searchArticles(query: string, page = 1, size = 20): Promise<GetArticleListResponse> {
    return await this.getArticleListUseCase.execute({
      query,
      page,
      size,
      status: 'published'
    });
  }

  public async getArticleBySlug(slug: string): Promise<Article | null> {
    return await this.articleRepository.findBySlug(slug);
  }

  // Statistics and Analytics
  public async getArticleStats() {
    return await this.articleRepository.getStats();
  }

  public async getPopularTags(limit = 20) {
    return await this.articleRepository.getPopularTags(limit);
  }

  // Utility Methods
  public async checkArticleExists(articleId: string): Promise<boolean> {
    return await this.articleRepository.exists(articleId);
  }

  public async checkUrlExists(url: string, excludeId?: string): Promise<boolean> {
    return await this.articleRepository.existsByUrl(url, excludeId);
  }

  // Legacy Format Conversion
  public convertToLegacyFormat(article: Article) {
    return article.toLegacyFormat();
  }

  public convertArticleListToLegacyFormat(articles: Article[]) {
    return articles.map(article => article.toLegacyFormat());
  }
}