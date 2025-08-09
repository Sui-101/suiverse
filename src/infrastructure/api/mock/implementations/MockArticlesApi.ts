/**
 * Mock implementation of ArticlesApi
 */

import { AxiosPromise, AxiosRequestConfig } from 'axios';
import { 
  ArticlesApi,
  ArticlesApiInterface,
  ArticlesApiV1ArticlesGetRequest,
  ArticlesApiV1ArticlesIdDeleteRequest,
  ArticlesApiV1ArticlesIdGetRequest,
  ArticlesApiV1ArticlesIdPatchRequest,
  ArticlesApiV1ArticlesIdReactionsPostRequest,
  ArticlesApiV1ArticlesPostRequest,
  ArticlesApiV1ArticlesSlugGetRequest,
} from '../../generated';
import {
  DtoArticleListPagedResponse,
  DtoArticleResponseWrapped,
  DtoStandardResponse,
  DtoArticleStatsResponseWrapped,
} from '../../generated/models';
import { MockApiBase } from '../base/MockApiBase';
import { MockDataStore } from '../store/MockDataStore';

export class MockArticlesApi extends MockApiBase implements ArticlesApiInterface {
  private store: MockDataStore;

  constructor() {
    super();
    this.store = MockDataStore.getInstance();
  }

  public async v1ArticlesGet(
    request?: ArticlesApiV1ArticlesGetRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoArticleListPagedResponse> {
    const page = request?.page || 1;
    const limit = request?.limit || 10;
    const articles = this.store.getArticles();
    
    // Apply filters
    let filteredArticles = articles;
    
    if (request?.categoryId) {
      filteredArticles = filteredArticles.filter(article => 
        article.categories?.some(cat => cat.id === request.categoryId)
      );
    }
    
    if (request?.authorId) {
      filteredArticles = filteredArticles.filter(article => 
        article.authorId === request.authorId
      );
    }
    
    if (request?.search) {
      const searchLower = request.search.toLowerCase();
      filteredArticles = filteredArticles.filter(article =>
        article.title?.toLowerCase().includes(searchLower) ||
        article.content?.toLowerCase().includes(searchLower)
      );
    }

    // Apply sorting
    if (request?.sortBy === 'views') {
      filteredArticles.sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0));
    } else if (request?.sortBy === 'likes') {
      filteredArticles.sort((a, b) => (b.likeCount || 0) - (a.likeCount || 0));
    } else {
      // Default: sort by date
      filteredArticles.sort((a, b) => 
        new Date(b.publishedAt || b.createdAt || '').getTime() - 
        new Date(a.publishedAt || a.createdAt || '').getTime()
      );
    }

    // Pagination
    const start = (page - 1) * limit;
    const paginatedArticles = filteredArticles.slice(start, start + limit);

    const response: DtoArticleListPagedResponse = {
      data: paginatedArticles,
      meta: {
        total: filteredArticles.length,
        page,
        limit,
        totalPages: Math.ceil(filteredArticles.length / limit),
      },
    };

    return this.createMockResponse(response);
  }

  public async v1ArticlesPost(
    request: ArticlesApiV1ArticlesPostRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoArticleResponseWrapped> {
    const newArticle = {
      id: parseInt(this.generateId()),
      ...request.request,
      slug: request.request.title?.toLowerCase().replace(/\s+/g, '-'),
      authorId: 'user-1', // Mock user
      viewCount: 0,
      likeCount: 0,
      isPublished: false,
      createdAt: this.getCurrentTimestamp(),
      updatedAt: this.getCurrentTimestamp(),
    };

    this.store.addArticle(newArticle);

    const response: DtoArticleResponseWrapped = {
      data: newArticle,
      meta: {
        message: 'Article created successfully',
      },
    };

    return this.createMockResponse(response, 201);
  }

  public async v1ArticlesIdGet(
    requestParameters: ArticlesApiV1ArticlesIdGetRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoArticleResponseWrapped> {
    const articles = this.store.getArticles();
    const article = articles.find(a => a.id === requestParameters.id);

    if (!article) {
      return this.createMockError('Article not found', 404);
    }

    const response: DtoArticleResponseWrapped = {
      data: article,
    };

    return this.createMockResponse(response);
  }

  public async v1ArticlesSlugGet(
    requestParameters: ArticlesApiV1ArticlesSlugGetRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoArticleResponseWrapped> {
    const article = this.store.getArticle(requestParameters.slug);

    if (!article) {
      return this.createMockError('Article not found', 404);
    }

    // Increment view count
    this.store.updateArticle(requestParameters.slug, {
      viewCount: (article.viewCount || 0) + 1,
    });

    const response: DtoArticleResponseWrapped = {
      data: { ...article, viewCount: (article.viewCount || 0) + 1 },
    };

    return this.createMockResponse(response);
  }

  public async v1ArticlesIdPatch(
    requestParameters: ArticlesApiV1ArticlesIdPatchRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoArticleResponseWrapped> {
    const articles = this.store.getArticles();
    const article = articles.find(a => a.id === requestParameters.id);

    if (!article) {
      return this.createMockError('Article not found', 404);
    }

    const updatedArticle = {
      ...article,
      ...requestParameters.request,
      updatedAt: this.getCurrentTimestamp(),
    };

    this.store.updateArticle(article.slug!, updatedArticle);

    const response: DtoArticleResponseWrapped = {
      data: updatedArticle,
      meta: {
        message: 'Article updated successfully',
      },
    };

    return this.createMockResponse(response);
  }

  public async v1ArticlesIdDelete(
    requestParameters: ArticlesApiV1ArticlesIdDeleteRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoStandardResponse> {
    const articles = this.store.getArticles();
    const article = articles.find(a => a.id === requestParameters.id);

    if (!article) {
      return this.createMockError('Article not found', 404);
    }

    this.store.deleteArticle(article.slug!);

    const response: DtoStandardResponse = {
      message: 'Article deleted successfully',
      status: 200,
    };

    return this.createMockResponse(response);
  }

  public async v1ArticlesIdReactionsPost(
    requestParameters: ArticlesApiV1ArticlesIdReactionsPostRequest,
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoStandardResponse> {
    const articles = this.store.getArticles();
    const article = articles.find(a => a.id === requestParameters.id);

    if (!article) {
      return this.createMockError('Article not found', 404);
    }

    // Update like count based on reaction type
    if (requestParameters.type === 'like') {
      this.store.updateArticle(article.slug!, {
        likeCount: (article.likeCount || 0) + 1,
      });
    }

    const response: DtoStandardResponse = {
      message: 'Reaction added successfully',
      status: 200,
    };

    return this.createMockResponse(response);
  }

  public async v1ArticlesStatsGet(
    options?: AxiosRequestConfig
  ): AxiosPromise<DtoArticleStatsResponseWrapped> {
    const articles = this.store.getArticles();
    
    const stats = {
      totalArticles: articles.length,
      publishedArticles: articles.filter(a => a.isPublished).length,
      totalViews: articles.reduce((sum, a) => sum + (a.viewCount || 0), 0),
      totalLikes: articles.reduce((sum, a) => sum + (a.likeCount || 0), 0),
      categoriesCount: new Set(articles.flatMap(a => a.categories?.map(c => c.id) || [])).size,
      authorsCount: new Set(articles.map(a => a.authorId)).size,
    };

    const response: DtoArticleStatsResponseWrapped = {
      data: stats,
    };

    return this.createMockResponse(response);
  }
}