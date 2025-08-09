/**
 * Article Mapper
 * 
 * Maps between legacy API format, clean architecture entities, and API client data
 */

import { Article, ArticleType, ArticleStatus, ArticleLanguage } from '../../domain/entities/Article';
import { ArticleApiData } from '../api/endpoints/ArticleApiClient';
import { UserId } from '../../domain/value-objects/UserId';

export class ArticleMapper {
  /**
   * Convert legacy API request format to ArticleApiData
   */
  fromLegacyRequest(data: any): Partial<ArticleApiData> {
    return {
      title: data.title,
      link: data.link,
      thumbnail: data.image_url || data.thumbnail,
      content: data.content,
      description: data.description,
      language: data.language || 'en',
      categories: data.category_ids?.map((id: number) => ({ id, name: '' })) || [],
      state: this.mapLegacyState(data.status || data.state),
      pubDate: data.pubDate || new Date().toISOString(),
    };
  }

  /**
   * Convert ArticleApiData to legacy API response format
   */
  toApiResponse(data: ArticleApiData): any {
    return {
      // Legacy format uses both article_id and id
      article_id: data.article_id || data.id,
      id: data.id || data.article_id,
      title: data.title,
      link: data.link,
      thumbnail: data.thumbnail || data.image?.url,
      pubDate: data.pubDate,
      categories: data.categories,
      language: data.language,
      heart: data.heart,
      author: data.author,
      org: data.author, // Legacy sometimes uses org instead of author
      registrar: data.registrar,
      am_i_like: data.am_i_like,
      state: data.state,
      image: data.image,
      content: data.content,
      description: data.description,
      created_at: data.created_at,
      updated_at: data.updated_at,
      // Additional legacy fields
      type: this.mapStateToType(data.state),
      status: this.mapStateToStatus(data.state),
      like_count: data.heart,
      view_count: 0, // Not available in current API
    };
  }

  /**
   * Convert domain Article entity to ArticleApiData
   */
  fromDomainEntity(article: Article): ArticleApiData {
    const legacyFormat = article.toLegacyFormat();
    return {
      article_id: legacyFormat.article_id,
      id: legacyFormat.id,
      title: legacyFormat.title,
      link: legacyFormat.link,
      thumbnail: legacyFormat.thumbnail,
      pubDate: legacyFormat.pubDate,
      categories: legacyFormat.categories,
      language: legacyFormat.language,
      heart: legacyFormat.heart,
      author: legacyFormat.author,
      registrar: legacyFormat.registrar,
      am_i_like: legacyFormat.am_i_like,
      state: legacyFormat.state,
      image: legacyFormat.image,
      content: article.content.value,
      description: article.description,
      created_at: article.createdAt.toISOString(),
      updated_at: article.updatedAt.toISOString(),
      type: article.type,
      slug: article.id, // Use ID as slug for now
    };
  }

  /**
   * Convert ArticleApiData to domain Article entity
   */
  toDomainEntity(data: ArticleApiData): Article {
    const registrarId = data.registrar?.username 
      ? UserId.fromString(data.registrar.username)
      : UserId.fromString('unknown');

    // Use the type from data if available, otherwise infer from state
    let articleType: ArticleType = 'recommend';
    if (data.type === 'original') {
      articleType = 'original';
    } else if (data.type === 'recommend') {
      articleType = 'recommend';
    }

    return Article.fromPersistence({
      id: data.id?.toString() || data.article_id?.toString(),
      title: data.title,
      url: data.link,
      registrarId: registrarId.value,
      content: data.content || '',
      description: data.description || '',
      type: articleType,
      status: this.mapStateToStatus(data.state) as ArticleStatus,
      language: (data.language || 'en') as ArticleLanguage,
      authors: data.author ? [data.author] : [],
      categories: data.categories || [],
      tags: [], // Tags not available in current API
      image: data.image || (data.thumbnail ? { url: data.thumbnail } : null),
      likeCount: data.heart,
      viewCount: 0, // Not available in current API
      createdAt: data.created_at ? new Date(data.created_at) : new Date(),
      updatedAt: data.updated_at ? new Date(data.updated_at) : new Date(),
      publishedAt: data.state === 'PUBLIC' && data.pubDate ? new Date(data.pubDate) : null,
    });
  }

  /**
   * Map legacy state to ArticleApiData state
   */
  private mapLegacyState(state?: string): 'PUBLIC' | 'DRAFT' | 'PRIVATE' {
    switch (state?.toLowerCase()) {
      case 'published':
      case 'public':
        return 'PUBLIC';
      case 'draft':
        return 'DRAFT';
      case 'private':
      case 'archived':
        return 'PRIVATE';
      default:
        return 'DRAFT';
    }
  }

  /**
   * Map state to article type
   */
  private mapStateToType(state: string): string {
    // In legacy system, we don't have explicit type, so we infer it
    return 'recommend'; // Default to recommend
  }

  /**
   * Map state to article status
   */
  private mapStateToStatus(state: string): string {
    switch (state) {
      case 'PUBLIC':
        return 'published';
      case 'DRAFT':
        return 'draft';
      case 'PRIVATE':
        return 'archived';
      default:
        return 'draft';
    }
  }
}