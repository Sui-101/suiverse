import { serverRequest } from '../serverApi';
import { 
  ArticleFeedParams, 
  ArticleListParams, 
  PaginationParams
} from '@/types/query';
import { 
  ArticleResponse, 
  ArticleStatus 
} from '@/types/article';
import { 
  ProjectResponse
} from '@/types/project';
import { UserResponse } from '@/types/user';
import { PaginationResponse } from '@/types/base';

// Helper to build query strings
const buildQuery = (params?: Record<string, any>): string => {
  if (!params) return '';
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      searchParams.append(key, String(value));
    }
  });
  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : '';
};

// Server-side API (for Next.js server components ONLY)
// This should only be imported in Server Components (app directory without 'use client')
export const serverApi = {
  auth: {
    validate: () => 
      serverRequest<boolean>('/api/auth/validate'),
  },
  
  user: {
    profile: (id?: number) => 
      serverRequest<UserResponse>(`/api/user${id ? `?id=${id}` : ''}`),
  },
  
  article: {
    list: (params?: ArticleListParams) => 
      serverRequest<PaginationResponse<ArticleResponse>>(
        `/api/article/list${buildQuery(params)}`
      ),
    
    feed: (params?: ArticleFeedParams) => 
      serverRequest<PaginationResponse<ArticleResponse>>(
        `/api/article/feed${buildQuery(params)}`
      ),
    
    stats: () => 
      serverRequest<{
        total_articles: number;
        public_articles: number;
        draft_articles: number;
        total_likes: number;
        articles_last_7_days: number;
        articles_last_30_days: number;
      }>('/api/article/stats'),
  },
  
  project: {
    list: (params?: PaginationParams) => 
      serverRequest<PaginationResponse<ProjectResponse>>(
        `/api/project/list${buildQuery(params)}`
      ),
  },
  
};