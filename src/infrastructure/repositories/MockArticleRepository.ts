/**
 * Mock Article Repository Implementation
 * 
 * In-memory implementation for testing and development purposes
 */

import { 
  IArticleRepository, 
  ArticleSearchParams, 
  ArticlePageResult, 
  ArticleStats 
} from '../../domain/repositories/IArticleRepository';
import { Article, ArticleStatus, ArticleType, ArticleLanguage } from '../../domain/entities/Article';
import { UserId } from '../../domain/value-objects/UserId';
import { mockArticles } from '../mock/articleMockData';

export class MockArticleRepository implements IArticleRepository {
  private articles: Map<string, Article> = new Map();

  constructor() {
    // Initialize with mock data from articleMockData
    this.initializeMockData().catch(console.error);
  }

  private async initializeMockData(): Promise<void> {
    // Import and use mock articles from articleMockData
    try {
      const { mockArticles } = await import('../mock/articleMockData');
      
      // Convert mock articles to domain entities
      mockArticles.forEach(mockArticle => {
        try {
          const mockUserId = UserId.generate();
          
          // Map the type correctly
          let articleType: 'recommend' | 'original' = 'recommend';
          if (mockArticle.type === 'original' || mockArticle.type === 'ORIGINAL') {
            articleType = 'original';
          }
          
          const article = Article.create(
            mockUserId,
            mockArticle.title,
            mockArticle.original_link,
            articleType,
            {
              description: mockArticle.description || '',
              language: (mockArticle.language?.toLowerCase() || 'en') as ArticleLanguage,
              content: mockArticle.content || '',
              authors: mockArticle.author ? [{
                username: mockArticle.author.username,
                name: mockArticle.author.username,
                profileImage: mockArticle.author.profile || undefined,
                socialMedia: mockArticle.author.twitter_username ? {
                  twitter: mockArticle.author.twitter_username
                } : undefined
              }] : [],
              categories: [{
                id: 1,
                name: mockArticle.category,
                type: mockArticle.category.toLowerCase()
              }],
              tags: mockArticle.tags || [],
              image: mockArticle.image_url ? {
                url: mockArticle.image_url,
                alt: mockArticle.title
              } : null
            }
          );
          
          // Set the ID to match the mock article ID and publish it
          const articleWithId = Article.fromPersistence({
            id: `article_${mockArticle.article_id}`,
            title: article.title.value,
            url: article.url.value,
            registrarId: article.registrarId.value,
            content: article.content.value,
            description: article.description,
            type: article.type,
            status: 'published',
            language: article.language,
            authors: article.authors,
            categories: article.categories,
            tags: article.tags,
            image: article.image,
            likeCount: mockArticle.hearts,
            viewCount: 0,
            createdAt: new Date(mockArticle.created_at * 1000),
            updatedAt: new Date(mockArticle.updated_at * 1000),
            publishedAt: new Date(mockArticle.created_at * 1000)
          });
          
          this.articles.set(articleWithId.id, articleWithId);
        } catch (error) {
          console.error(`Failed to convert mock article ${mockArticle.article_id}:`, error);
        }
      });
    } catch (error) {
      console.error('Failed to load mock articles:', error);
    }
  }

  async save(article: Article): Promise<void> {
    this.articles.set(article.id, article);
  }

  async findById(id: string): Promise<Article | null> {
    return this.articles.get(id) || null;
  }

  async findWithParams(params: ArticleSearchParams): Promise<ArticlePageResult> {
    console.log('MockArticleRepository: Using mock data with params:', params);
    let filteredArticles = Array.from(this.articles.values());

    // Apply filters
    if (params.status) {
      filteredArticles = filteredArticles.filter(article => article.status === params.status);
    }

    if (params.type) {
      filteredArticles = filteredArticles.filter(article => article.type === params.type);
    }

    if (params.language) {
      filteredArticles = filteredArticles.filter(article => article.language === params.language);
    }

    if (params.authorUsername) {
      filteredArticles = filteredArticles.filter(article => 
        article.authors.some(author => author.username === params.authorUsername)
      );
    }

    if (params.categoryId) {
      filteredArticles = filteredArticles.filter(article => 
        article.categories.some(cat => cat.id === params.categoryId)
      );
    }

    if (params.tags && params.tags.length > 0) {
      filteredArticles = filteredArticles.filter(article => 
        params.tags!.some(tag => article.tags.includes(tag))
      );
    }

    if (params.query) {
      const searchQuery = params.query.toLowerCase();
      filteredArticles = filteredArticles.filter(article => 
        article.title.value.toLowerCase().includes(searchQuery) ||
        article.description.toLowerCase().includes(searchQuery) ||
        article.content.value.toLowerCase().includes(searchQuery)
      );
    }

    // Apply sorting
    const sortBy = params.sortBy || 'created_at';
    const sortOrder = params.sortOrder || 'desc';

    filteredArticles.sort((a, b) => {
      let comparison = 0;

      switch (sortBy) {
        case 'title':
          comparison = a.title.value.localeCompare(b.title.value);
          break;
        case 'created_at':
          comparison = a.createdAt.getTime() - b.createdAt.getTime();
          break;
        case 'updated_at':
          comparison = a.updatedAt.getTime() - b.updatedAt.getTime();
          break;
        case 'published_at':
          const aPublished = a.publishedAt?.getTime() || 0;
          const bPublished = b.publishedAt?.getTime() || 0;
          comparison = aPublished - bPublished;
          break;
        case 'like_count':
          comparison = a.likeCount - b.likeCount;
          break;
        case 'view_count':
          comparison = a.viewCount - b.viewCount;
          break;
      }

      return sortOrder === 'desc' ? -comparison : comparison;
    });

    // Apply pagination
    const page = params.page || 1;
    const size = params.size || 20;
    const startIndex = (page - 1) * size;
    const endIndex = startIndex + size;

    const paginatedArticles = filteredArticles.slice(startIndex, endIndex);

    return {
      articles: paginatedArticles,
      totalCount: filteredArticles.length,
      currentPage: page,
      totalPages: Math.ceil(filteredArticles.length / size),
      hasMore: endIndex < filteredArticles.length
    };
  }

  async findBySlug(slug: string): Promise<Article | null> {
    // For mock implementation, try to find by slug in ID
    const article = Array.from(this.articles.values()).find(
      article => article.id.includes(slug) || article.url.value.includes(slug)
    );
    return article || null;
  }

  async findFeatured(limit: number): Promise<Article[]> {
    // Return articles with highest like count
    const articles = Array.from(this.articles.values())
      .filter(article => article.status === 'published')
      .sort((a, b) => b.likeCount - a.likeCount)
      .slice(0, limit);
    
    return articles;
  }

  async findTrending(timeframe: 'day' | 'week' | 'month', limit: number): Promise<Article[]> {
    // For mock, return articles with most views/likes in timeframe
    const now = new Date();
    let startDate: Date;

    switch (timeframe) {
      case 'day':
        startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        break;
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
    }

    const articles = Array.from(this.articles.values())
      .filter(article => 
        article.status === 'published' &&
        article.publishedAt &&
        article.publishedAt >= startDate
      )
      .sort((a, b) => (b.likeCount + b.viewCount) - (a.likeCount + a.viewCount))
      .slice(0, limit);

    return articles;
  }

  async findRecent(limit: number): Promise<Article[]> {
    const articles = Array.from(this.articles.values())
      .filter(article => article.status === 'published')
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);

    return articles;
  }

  async update(article: Article): Promise<void> {
    this.articles.set(article.id, article);
  }

  async delete(id: string): Promise<void> {
    this.articles.delete(id);
  }

  async exists(id: string): Promise<boolean> {
    return this.articles.has(id);
  }

  async existsByUrl(url: string, excludeId?: string): Promise<boolean> {
    const articles = Array.from(this.articles.values());
    return articles.some(article => 
      article.url.value === url && 
      (!excludeId || article.id !== excludeId)
    );
  }

  async getStats(): Promise<ArticleStats> {
    const articles = Array.from(this.articles.values());
    const now = new Date();
    const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    return {
      total_articles: articles.length,
      public_articles: articles.filter(a => a.status === 'published').length,
      draft_articles: articles.filter(a => a.status === 'draft').length,
      total_likes: articles.reduce((sum, a) => sum + a.likeCount, 0),
      articles_last_7_days: articles.filter(a => a.createdAt >= last7Days).length,
      articles_last_30_days: articles.filter(a => a.createdAt >= last30Days).length
    };
  }

  async getPopularTags(limit: number): Promise<Array<{ tag: string; count: number }>> {
    const tagCounts = new Map<string, number>();

    Array.from(this.articles.values()).forEach(article => {
      article.tags.forEach(tag => {
        tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
      });
    });

    return Array.from(tagCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([tag, count]) => ({ tag, count }));
  }

  async saveAll(articles: Article[]): Promise<void> {
    articles.forEach(article => {
      this.articles.set(article.id, article);
    });
  }

  async deleteAll(ids: string[]): Promise<void> {
    ids.forEach(id => {
      this.articles.delete(id);
    });
  }
}