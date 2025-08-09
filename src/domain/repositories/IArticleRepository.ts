/**
 * Article Repository Interface
 * 
 * Defines the contract for persisting and retrieving articles
 */

import { Article, ArticleStatus, ArticleType, ArticleLanguage } from '../entities/Article';
import { UserId } from '../value-objects/UserId';

export interface ArticleSearchParams {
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

export interface ArticlePageResult {
  articles: Article[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
  hasMore: boolean;
}

export interface ArticleStats {
  totalArticles: number;
  publishedArticles: number;
  draftArticles: number;
  archivedArticles: number;
  totalLikes: number;
  totalViews: number;
  averageLikes: number;
  averageViews: number;
  articlesThisWeek: number;
  articlesThisMonth: number;
}

export interface IArticleRepository {
  /**
   * Save an article
   */
  save(article: Article): Promise<void>;

  /**
   * Find article by ID
   */
  findById(id: string): Promise<Article | null>;

  /**
   * Find articles with search and pagination
   */
  findWithParams(params: ArticleSearchParams): Promise<ArticlePageResult>;

  /**
   * Find articles by registrar
   */
  findByRegistrarId(registrarId: UserId, params?: ArticleSearchParams): Promise<ArticlePageResult>;

  /**
   * Find articles by author username
   */
  findByAuthorUsername(username: string, params?: ArticleSearchParams): Promise<ArticlePageResult>;

  /**
   * Find articles by category
   */
  findByCategoryId(categoryId: number, params?: ArticleSearchParams): Promise<ArticlePageResult>;

  /**
   * Find articles by tags
   */
  findByTags(tags: string[], params?: ArticleSearchParams): Promise<ArticlePageResult>;

  /**
   * Find trending articles
   */
  findTrending(timeframe: 'day' | 'week' | 'month', limit?: number): Promise<Article[]>;

  /**
   * Find featured articles
   */
  findFeatured(limit?: number): Promise<Article[]>;

  /**
   * Find recent articles
   */
  findRecent(limit?: number): Promise<Article[]>;

  /**
   * Find related articles
   */
  findRelated(articleId: string, limit?: number): Promise<Article[]>;

  /**
   * Check if article exists
   */
  exists(id: string): Promise<boolean>;

  /**
   * Check if URL is already used
   */
  existsByUrl(url: string, excludeId?: string): Promise<boolean>;

  /**
   * Find article by slug
   */
  findBySlug(slug: string): Promise<Article | null>;

  /**
   * Delete article
   */
  delete(id: string): Promise<void>;

  /**
   * Get article statistics
   */
  getStats(): Promise<ArticleStats>;

  /**
   * Get statistics by registrar
   */
  getStatsByRegistrarId(registrarId: UserId): Promise<ArticleStats>;

  /**
   * Get popular tags
   */
  getPopularTags(limit?: number): Promise<Array<{ tag: string; count: number }>>;

  /**
   * Get articles count by status
   */
  getCountByStatus(status: ArticleStatus): Promise<number>;

  /**
   * Search articles by title or content
   */
  searchByText(query: string, params?: ArticleSearchParams): Promise<ArticlePageResult>;

  /**
   * Find articles that need review (draft articles older than X days)
   */
  findDraftsNeedingReview(daysSinceDraft: number): Promise<Article[]>;

  /**
   * Update view count
   */
  incrementViewCount(id: string): Promise<void>;

  /**
   * Update like count
   */
  updateLikeCount(id: string, increment: boolean): Promise<void>;
}