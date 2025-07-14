import { clientRequest } from '../clientApi';
import { 
  AuthLoginRequest, 
  AuthResponse, 
  AuthSignupRequest, 
  AuthSyncRequest,
  AuthVerifyEmailRequest 
} from '@/types/auth';
import { 
  ArticleFeedParams, 
  ArticleListParams, 
  PaginationParams,
  PointListParams 
} from '@/types/query';
import { 
  ArticleRequest, 
  ArticleResponse, 
  ArticleStats,
  ArticleStatus 
} from '@/types/article';
import { 
  SeriesRequest, 
  SeriesResponse,
  SeriesAddArticleRequest 
} from '@/types/series';
import { 
  QuizResponse, 
  QuizRequest,
  QuizStatus 
} from '@/types/quiz';
import { 
  ProjectResponse, 
  ProjectListingRequest,
  ProjectStatus 
} from '@/types/project';
import { 
  ExamResponse, 
  ExamRequest,
  CertificationRequest,
  CertificationResponse 
} from '@/types/exam';
import { 
  CategoryRequest, 
  CategoryResponse,
  CategoryType 
} from '@/types/category';
import { UserResponse, UserUpdateRequest } from '@/types/user';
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

// Client-side API (for browser)
export const api = {
  // Auth endpoints
  auth: {
    validate: () => 
      clientRequest<boolean>('/api/auth/validate'),
    
    sync: (data: AuthSyncRequest) => 
      clientRequest<AuthResponse>('/api/auth/twitter/sync', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    
    login: (data: AuthLoginRequest) => 
      clientRequest<AuthResponse>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    
    signup: (data: AuthSignupRequest) => 
      clientRequest<{ message: string }>('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    
    verifyEmail: (data: AuthVerifyEmailRequest) => 
      clientRequest<{ message: string }>('/api/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    
    refresh: (refreshToken: string) => 
      clientRequest<AuthResponse>('/api/auth/refresh', {
        method: 'POST',
        body: JSON.stringify({ refresh_token: refreshToken })
      }),
  },

  // User endpoints
  user: {
    profile: (id?: number) => 
      clientRequest<UserResponse>(`/api/user${id ? `?id=${id}` : ''}`),
    
    update: (data: UserUpdateRequest) => 
      clientRequest<UserResponse>('/api/user', {
        method: 'PATCH',
        body: JSON.stringify(data)
      }),
    
    list: (params?: PaginationParams) => 
      clientRequest<PaginationResponse<UserResponse>>(
        `/api/user/list${buildQuery(params)}`
      ),
  },

  // Article endpoints
  article: {
    list: (params?: ArticleListParams) => 
      clientRequest<PaginationResponse<ArticleResponse>>(
        `/api/article/list${buildQuery(params)}`
      ),
    
    feed: (params?: ArticleFeedParams) => 
      clientRequest<PaginationResponse<ArticleResponse>>(
        `/api/article/feed${buildQuery(params)}`
      ),
    
    search: (query: string, params?: PaginationParams) => 
      clientRequest<PaginationResponse<ArticleResponse>>(
        `/api/article/search${buildQuery({ query, ...params })}`
      ),
    
    stats: () => 
      clientRequest<ArticleStats>('/api/article/stats'),
    
    create: (data: ArticleRequest) => 
      clientRequest<ArticleResponse>('/api/article', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    
    update: (data: ArticleRequest & { article_id: number }) => 
      clientRequest<ArticleResponse>('/api/article', {
        method: 'PATCH',
        body: JSON.stringify(data)
      }),
    
    delete: (id: number) => 
      clientRequest<void>(`/api/article?id=${id}`, {
        method: 'DELETE'
      }),
    
    like: (id: number) => 
      clientRequest<void>(`/api/article/like?id=${id}`, {
        method: 'PUT'
      }),
    
    unlike: (id: number) => 
      clientRequest<void>(`/api/article/like?id=${id}`, {
        method: 'DELETE'
      }),
  },

  // Series endpoints
  series: {
    list: (params?: PaginationParams) => 
      clientRequest<PaginationResponse<SeriesResponse>>(
        `/api/series/list${buildQuery(params)}`
      ),
    
    create: (data: SeriesRequest) => 
      clientRequest<SeriesResponse>('/api/series', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    
    update: (id: number, data: SeriesRequest) => 
      clientRequest<SeriesResponse>(`/api/series/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data)
      }),
    
    delete: (id: number) => 
      clientRequest<void>(`/api/series/${id}`, {
        method: 'DELETE'
      }),
    
    addArticle: (id: number, articleId: number) => 
      clientRequest<void>(`/api/series/${id}/article`, {
        method: 'POST',
        body: JSON.stringify({ article_id: articleId })
      }),
    
    removeArticle: (id: number, articleId: number) => 
      clientRequest<void>(`/api/series/${id}/article/${articleId}`, {
        method: 'DELETE'
      }),
  },

  // Quiz endpoints  
  quiz: {
    list: (params?: PaginationParams) => 
      clientRequest<PaginationResponse<QuizResponse>>(
        `/api/quiz/list${buildQuery(params)}`
      ),
    
    pending: () => 
      clientRequest<PaginationResponse<QuizResponse>>('/api/quiz/pending'),
    
    create: (data: QuizRequest) => 
      clientRequest<QuizResponse>('/api/quiz', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    
    update: (id: number, data: Partial<QuizRequest>) => 
      clientRequest<QuizResponse>(`/api/quiz/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data)
      }),
    
    approve: (id: number) => 
      clientRequest<QuizResponse>(`/api/quiz/${id}/approve`, {
        method: 'PUT'
      }),
    
    delete: (id: number) => 
      clientRequest<void>(`/api/quiz/${id}`, {
        method: 'DELETE'
      }),
  },

  // Point endpoints
  point: {
    top: (params?: PointListParams) => 
      clientRequest<PaginationResponse<{ user: UserResponse; total_points: number; rank: number }>>(
        `/api/point/top${buildQuery(params)}`
      ),
    
    history: (userId?: number, params?: PaginationParams) => 
      clientRequest<PaginationResponse<{
        point_log_id: number;
        user_id: number;
        points: number;
        reason: string;
        created_at: number;
      }>>(
        `/api/point/history${buildQuery({ user_id: userId, ...params })}`
      ),
    
    myHistory: (params?: PaginationParams) => 
      clientRequest<PaginationResponse<{
        point_log_id: number;
        user_id: number;
        points: number;
        reason: string;
        created_at: number;
      }>>(
        `/api/point/my-history${buildQuery(params)}`
      ),
  },

  // Project endpoints
  project: {
    list: (params?: PaginationParams) => 
      clientRequest<PaginationResponse<ProjectResponse>>(
        `/api/project/list${buildQuery(params)}`
      ),
    
    search: (query: string, params?: PaginationParams) => 
      clientRequest<PaginationResponse<ProjectResponse>>(
        `/api/project/search${buildQuery({ query, ...params })}`
      ),
    
    requestListing: (data: ProjectListingRequest) => 
      clientRequest<{ message: string }>('/api/project/listing', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    
    listingRequests: (params?: PaginationParams) => 
      clientRequest<PaginationResponse<ProjectResponse>>(
        `/api/project/listing${buildQuery(params)}`
      ),
    
    updateListing: (id: number, status: ProjectStatus) => 
      clientRequest<ProjectResponse>(`/api/project/listing/${id}`, {
        method: 'POST',
        body: JSON.stringify({ status })
      }),
    
    delete: (id: number) => 
      clientRequest<void>(`/api/project?id=${id}`, {
        method: 'DELETE'
      }),
    
    heart: (id: number) => 
      clientRequest<void>(`/api/project/heart?id=${id}`, {
        method: 'PUT'
      }),
  },

  // Category endpoints
  category: {
    listProjects: (params?: PaginationParams) => 
      clientRequest<PaginationResponse<CategoryResponse>>(
        `/api/category/project${buildQuery(params)}`
      ),
    
    create: (data: CategoryRequest) => 
      clientRequest<CategoryResponse>('/api/category', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    
    delete: (id: number) => 
      clientRequest<void>(`/api/category?id=${id}`, {
        method: 'DELETE'
      }),
  },

  // Image upload
  image: {
    upload: (file: File, type: 'profile' | 'article' | 'project' | 'organization') => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', type);
      
      return clientRequest<{ url: string; width: number; height: number }>('/api/image/upload', {
        method: 'POST',
        body: formData,
        headers: {} // Let browser set Content-Type
      });
    },
  },

  // Exam endpoints
  exam: {
    list: (params?: PaginationParams) => 
      clientRequest<PaginationResponse<ExamResponse>>(
        `/api/exam/list${buildQuery(params)}`
      ),
    
    create: (data: ExamRequest) => 
      clientRequest<ExamResponse>('/api/exam', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    
    update: (id: number, data: ExamRequest) => 
      clientRequest<ExamResponse>(`/api/exam/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data)
      }),
    
    delete: (id: number) => 
      clientRequest<void>(`/api/exam/${id}`, {
        method: 'DELETE'
      }),
  },

  // Certification endpoints
  certification: {
    list: (params?: PaginationParams) => 
      clientRequest<PaginationResponse<CertificationResponse>>(
        `/api/certification/list${buildQuery(params)}`
      ),
    
    create: (data: CertificationRequest) => 
      clientRequest<CertificationResponse>('/api/certification', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    
    verify: (certId: string) => 
      clientRequest<CertificationResponse>(
        `/api/certification/verify?cert_id=${certId}`
      ),
  },
};