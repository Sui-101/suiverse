/**
 * Article Repository Implementation
 * 
 * Infrastructure implementation of the article repository interface
 */

import { 
  IArticleRepository, 
  ArticleSearchParams, 
  ArticlePageResult, 
  ArticleStats 
} from '../../domain/repositories/IArticleRepository';
import { Article, ArticleStatus } from '../../domain/entities/Article';
import { UserId } from '../../domain/value-objects/UserId';
import { articlesApi } from '../api';
import { ArticleMapper } from '../mappers/ArticleMapper';
import { DtoArticleRequest, DtoArticleUpdateRequestV2 } from '../api/generated/models';

export class ArticleRepository implements IArticleRepository {
  private mapper: ArticleMapper;

  constructor() {
    this.mapper = new ArticleMapper();
  }

  async save(article: Article): Promise<void> {
    const apiData = this.mapper.fromDomainEntity(article);
    
    if (await this.exists(article.id)) {
      // Update existing article
      const updateRequest: DtoArticleUpdateRequestV2 = {
        title: apiData.title,
        content: apiData.content,
        category_id: apiData.category_id,
        status: apiData.status,
        series_id: apiData.series_id,
        tags: apiData.tags,
        twitter_url: apiData.twitter_url
      };
      
      await articlesApi.v1ArticlesIdPut({
        id: parseInt(article.id),
        articleUpdateRequestV2: updateRequest
      });
    } else {
      // Create new article
      const createRequest: DtoArticleRequest = {
        title: apiData.title,
        content: apiData.content,
        category_id: apiData.category_id,
        status: apiData.status,
        series_id: apiData.series_id,
        tags: apiData.tags,
        twitter_url: apiData.twitter_url
      };
      
      await articlesApi.v1ArticlesPost({
        articleRequest: createRequest
      });
    }
  }

  async findById(id: string): Promise<Article | null> {
    try {
      const response = await articlesApi.v1ArticlesIdGet({
        id: parseInt(id)
      });
      
      if (response.data.success && response.data.data) {
        return this.mapper.toDomainEntity(response.data.data as any);
      }
      return null;
    } catch (error) {
      return null;
    }
  }

  async findWithParams(params: ArticleSearchParams): Promise<ArticlePageResult> {
    console.log('ArticleRepository: Calling real API with params:', params);
    try {
      const response = await articlesApi.v1ArticlesGet({
        page: params.page,
        per_page: params.perPage,
        category_id: params.categoryId,
        status: params.status as any,
        author_id: params.authorId,
        series_id: params.seriesId,
        sort: params.sort,
        q: params.query
      });

      if (response.data.success && response.data.data) {
        const data = response.data.data as any;
        const articles = data.items?.map((item: any) => this.mapper.toDomainEntity(item)) || [];
        
        return {
          items: articles,
          total: data.total || 0,
          page: data.page || params.page || 1,
          perPage: data.per_page || params.perPage || 10,
          totalPages: data.total_pages || Math.ceil((data.total || 0) / (params.perPage || 10))
        };
      }

      return {
        items: [],
        total: 0,
        page: params.page || 1,
        perPage: params.perPage || 10,
        totalPages: 0
      };
    } catch (error) {
      console.error('Error fetching articles:', error);
      return {
        items: [],
        total: 0,
        page: params.page || 1,
        perPage: params.perPage || 10,
        totalPages: 0
      };
    }
  }

  async deleteById(id: string): Promise<void> {
    await articlesApi.v1ArticlesIdDelete({
      id: parseInt(id)
    });
  }

  async exists(id: string): Promise<boolean> {
    try {
      const response = await articlesApi.v1ArticlesIdGet({
        id: parseInt(id)
      });
      return response.data.success && !!response.data.data;
    } catch (error) {
      return false;
    }
  }

  async updateStatus(id: string, status: ArticleStatus): Promise<void> {
    await articlesApi.v1ArticlesIdStatusPatch({
      id: parseInt(id),
      status: status as any
    });
  }

  async getArticleStats(params?: { categoryId?: number; seriesId?: number }): Promise<ArticleStats> {
    try {
      const response = await articlesApi.v1ArticlesStatsGet({
        category_id: params?.categoryId,
        series_id: params?.seriesId
      });

      if (response.data.success && response.data.data) {
        const stats = response.data.data as any;
        return {
          total: stats.total || 0,
          published: stats.published || 0,
          draft: stats.draft || 0,
          archived: stats.archived || 0,
          byCategory: stats.by_category || {},
          bySeries: stats.by_series || {}
        };
      }

      return {
        total: 0,
        published: 0,
        draft: 0,
        archived: 0,
        byCategory: {},
        bySeries: {}
      };
    } catch (error) {
      console.error('Error fetching article stats:', error);
      return {
        total: 0,
        published: 0,
        draft: 0,
        archived: 0,
        byCategory: {},
        bySeries: {}
      };
    }
  }

  async findByAuthor(authorId: UserId, params?: ArticleSearchParams): Promise<ArticlePageResult> {
    return this.findWithParams({
      ...params,
      authorId: parseInt(authorId.value)
    });
  }

  async findByCategory(categoryId: number, params?: ArticleSearchParams): Promise<ArticlePageResult> {
    return this.findWithParams({
      ...params,
      categoryId
    });
  }

  async findBySeries(seriesId: number, params?: ArticleSearchParams): Promise<ArticlePageResult> {
    return this.findWithParams({
      ...params,
      seriesId
    });
  }

  async searchArticles(query: string, params?: ArticleSearchParams): Promise<ArticlePageResult> {
    try {
      const response = await articlesApi.v1ArticlesSearchGet({
        q: query,
        page: params?.page,
        per_page: params?.perPage,
        category_id: params?.categoryId,
        status: params?.status as any,
        author_id: params?.authorId,
        series_id: params?.seriesId,
        sort: params?.sort
      });

      if (response.data.success && response.data.data) {
        const data = response.data.data as any;
        const articles = data.items?.map((item: any) => this.mapper.toDomainEntity(item)) || [];
        
        return {
          items: articles,
          total: data.total || 0,
          page: data.page || params?.page || 1,
          perPage: data.per_page || params?.perPage || 10,
          totalPages: data.total_pages || Math.ceil((data.total || 0) / (params?.perPage || 10))
        };
      }

      return {
        items: [],
        total: 0,
        page: params?.page || 1,
        perPage: params?.perPage || 10,
        totalPages: 0
      };
    } catch (error) {
      console.error('Error searching articles:', error);
      return {
        items: [],
        total: 0,
        page: params?.page || 1,
        perPage: params?.perPage || 10,
        totalPages: 0
      };
    }
  }

  async getPersonalizedFeed(userId: UserId, params?: ArticleSearchParams): Promise<ArticlePageResult> {
    try {
      const response = await articlesApi.v1ArticlesFeedGet({
        page: params?.page,
        per_page: params?.perPage
      });

      if (response.data.success && response.data.data) {
        const data = response.data.data as any;
        const articles = data.items?.map((item: any) => this.mapper.toDomainEntity(item)) || [];
        
        return {
          items: articles,
          total: data.total || 0,
          page: data.page || params?.page || 1,
          perPage: data.per_page || params?.perPage || 10,
          totalPages: data.total_pages || Math.ceil((data.total || 0) / (params?.perPage || 10))
        };
      }

      return {
        items: [],
        total: 0,
        page: params?.page || 1,
        perPage: params?.perPage || 10,
        totalPages: 0
      };
    } catch (error) {
      console.error('Error fetching personalized feed:', error);
      return {
        items: [],
        total: 0,
        page: params?.page || 1,
        perPage: params?.perPage || 10,
        totalPages: 0
      };
    }
  }
}