import { ArticleStatus } from "./article";

export interface PaginationParams {
    idx?: number;
    size?: number;
  }
  
  export interface ArticleListParams extends PaginationParams {
    status?: ArticleStatus;
    category_id?: number;
    org_id?: number;
    author_id?: number;
  }
  
  export interface ArticleFeedParams extends PaginationParams {
    starts_at?: string;
  }
  
  export interface PointListParams extends PaginationParams {
    period?: 'day' | 'week' | 'month' | 'all';
  }