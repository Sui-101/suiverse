import { CategoryResponse } from "./category";
import { UserResponse } from "./user";

export interface ArticleRequest {
  title: string;
  link: string;
  description?: string;
  image_url?: string;
  author_ids?: number[];
  org_id?: number;
  category_ids?: number[];
  tags?: string[];
}

export interface ArticleResponse {
  article_id: number;
  title: string;
  link: string;
  description?: string;
  image?: {
    url: string;
    width: number;
    height: number;
  };
  authors: UserResponse[];
  organization?: {
    organization_id: number;
    name: string;
    logo_url?: string;
    verified: boolean;
  };
  registrar: UserResponse;
  categories: CategoryResponse[];
  tags: string[];
  likes: number[];
  status: ArticleStatus;
  created_at: number;
  updated_at: number;
}

export enum ArticleStatus {
  PUBLIC = 0,
  DRAFT = 1,
  PRIVATE = 2,
}

export interface ArticleStats {
  total_articles: number;
  public_articles: number;
  draft_articles: number;
  total_likes: number;
  articles_last_7_days: number;
  articles_last_30_days: number;
}