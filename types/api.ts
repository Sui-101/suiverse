import { SearchParams } from "next/dist/server/request/search-params";
import { AuthConnectTwitterRequest, AuthLoginRequest, AuthRefreshRequest, AuthResponse, AuthSignupRequest, AuthSyncRequest, AuthVerifyEmailRequest } from "./auth";
import { ArticleFeedParams, ArticleListParams, PaginationParams, PointListParams } from "./query";
import { ApiResponse } from "./response";
import { UserBriefResponse, UserResponse } from "./user";
import { ArticleRequest, ArticleResponse, ArticleStatusUpdateRequest, ArticleUpdateRequest } from "./article";
import { PaginationResponse } from "./base";
import { SeriesAddArticleRequest, SeriesRequest, SeriesResponse } from "./series";
import { Category, CategoryRequest } from "./category";
import { ImageCreateRequest, ImageCreateResponse } from "./image";
import { OrganizationRequest, OrganizationResponse, OrganizationStatusUpdateRequest } from "./organization";
import { PointTopResponse } from "./point";
import { Quiz, QuizResponse } from "./quiz";

export interface SuiverseAPI {
    // Auth endpoints
    auth: {
      sync: (data: AuthSyncRequest) => Promise<ApiResponse<AuthResponse>>;
      refresh: (data: AuthRefreshRequest) => Promise<ApiResponse<AuthResponse>>;
      signup: (data: AuthSignupRequest) => Promise<ApiResponse<string>>;
      verifyEmail: (data: AuthVerifyEmailRequest) => Promise<ApiResponse<string>>;
      login: (data: AuthLoginRequest) => Promise<ApiResponse<AuthResponse>>;
      connectTwitter: (data: AuthConnectTwitterRequest) => Promise<ApiResponse<UserResponse>>;
    };
    
    // Article endpoints
    article: {
      list: (params?: ArticleListParams) => Promise<ApiResponse<PaginationResponse<ArticleResponse>>>;
      search: (params: SearchParams) => Promise<ApiResponse<PaginationResponse<ArticleResponse>>>;
      feed: (params?: ArticleFeedParams) => Promise<ApiResponse<PaginationResponse<ArticleResponse>>>;
      create: (data: ArticleRequest) => Promise<ApiResponse<ArticleResponse>>;
      update: (id: number, data: ArticleUpdateRequest) => Promise<ApiResponse<ArticleResponse>>;
      updateStatus: (id: number, data: ArticleStatusUpdateRequest) => Promise<ApiResponse<ArticleResponse>>;
      delete: (id: number) => Promise<ApiResponse<void>>;
      addLike: (id: number) => Promise<ApiResponse<void>>;
      deleteLike: (id: number) => Promise<ApiResponse<void>>;
    };
    
    // Series endpoints
    series: {
      list: (params?: PaginationParams) => Promise<ApiResponse<PaginationResponse<SeriesResponse>>>;
      create: (data: SeriesRequest) => Promise<ApiResponse<SeriesResponse>>;
      update: (id: number, data: SeriesRequest) => Promise<ApiResponse<SeriesResponse>>;
      delete: (id: number) => Promise<ApiResponse<void>>;
      addArticle: (id: number, data: SeriesAddArticleRequest) => Promise<ApiResponse<void>>;
      removeArticle: (id: number, articleId: number) => Promise<ApiResponse<void>>;
    };
    
    // Category endpoints
    category: {
      listProjects: (params?: PaginationParams) => Promise<ApiResponse<PaginationResponse<Category>>>;
      listArticles: (params?: PaginationParams) => Promise<ApiResponse<PaginationResponse<Category>>>;
      create: (data: CategoryRequest) => Promise<ApiResponse<Category>>;
      update: (id: string, data: CategoryRequest) => Promise<ApiResponse<Category>>;
      delete: (id: string) => Promise<ApiResponse<void>>;
    };
    
    // Image endpoints
    image: {
      create: (data: ImageCreateRequest) => Promise<ApiResponse<ImageCreateResponse>>;
      delete: (id: string) => Promise<ApiResponse<void>>;
    };
    
    // Organization endpoints
    organization: {
      list: (params?: PaginationParams) => Promise<ApiResponse<PaginationResponse<OrganizationResponse>>>;
      search: (params: SearchParams) => Promise<ApiResponse<PaginationResponse<OrganizationResponse>>>;
      create: (data: OrganizationRequest) => Promise<ApiResponse<OrganizationResponse>>;
      update: (id: number, data: OrganizationRequest) => Promise<ApiResponse<OrganizationResponse>>;
      updateStatus: (id: number, data: OrganizationStatusUpdateRequest) => Promise<ApiResponse<OrganizationResponse>>;
      delete: (id: number) => Promise<ApiResponse<void>>;
    };
    
    // Point endpoints
    point: {
      list: (params?: PointListParams) => Promise<ApiResponse<PointTopResponse[]>>;
    };
    
    // User endpoints
    user: {
      profile: (id: number) => Promise<ApiResponse<UserResponse>>;
      search: (params: SearchParams) => Promise<ApiResponse<PaginationResponse<UserBriefResponse>>>;
      me: () => Promise<ApiResponse<UserResponse>>;
      updateProfile: (data: { profile_url: string }) => Promise<ApiResponse<string>>;
    };
    
    // Quiz endpoints (Admin only)
    quiz: {
      upload: (data: Quiz) => Promise<ApiResponse<QuizResponse>>;
      listPending: (limit?: number) => Promise<ApiResponse<PaginationResponse<QuizResponse>>>;
      approve: (id: number) => Promise<ApiResponse<{ status: string }>>;
    };
  }
  