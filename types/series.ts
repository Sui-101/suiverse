import { ArticleResponse } from "./article";
import { UserBriefResponse } from "./user";

export interface SeriesRequest {
    name: string;
    description?: string;
  }
  
  export interface SeriesResponse {
    id: number;
    user: UserBriefResponse;
    name: string;
    description: string;
    article_count: number;
    articles: ArticleResponse[];
    created_at: string;
    updated_at: string;
  }
  
  export interface SeriesAddArticleRequest {
    article_id: number;
    order?: number;
  }