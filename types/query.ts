import { ArticleStatus } from "./article";

export interface PaginationParams {
    idx?: number;  // page index (default: 1)
    size?: number; // page size (default: 10)
}
  
export interface SearchParams extends PaginationParams {
    q: string; // search query
}
  
export interface ArticleListParams extends PaginationParams {
    status?: ArticleStatus;
}
  
export interface ArticleFeedParams extends PaginationParams {
    starts_at?: string; // YYYY-MM-DD HH:mm:SS format
}
  
export interface PointListParams {
    limit?: number; // default: 100
}
  