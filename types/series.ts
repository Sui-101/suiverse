import { ArticleResponse } from "./article";
import { UserResponse } from "./user";

export interface SeriesRequest {
    name: string;
    description: string;
    image_url?: string;
  }
  
  export interface SeriesResponse {
    series_id: number;
    name: string;
    description: string;
    image_url?: string;
    creator: UserResponse;
    articles: ArticleResponse[];
    created_at: number;
    updated_at: number;
  }
  
  export interface SeriesAddArticleRequest {
    article_id: number;
  }