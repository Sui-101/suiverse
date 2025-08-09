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
  id: number;
  registrar?: {
    id: number;
    username: string;
    profile: any | null;
  };
  author?: UserResponse;
  translator?: UserResponse | null;
  authors?: any[];
  title: string;
  content?: string;
  description?: string;
  link?: string;
  original_link: string;
  type: ArticleType;
  status?: ArticleStatus;
  category?: ArticleCategory | {
    id: number;
    name: string;
    type: string;
    created_at: string;
    updated_at: string;
  };
  categories?: Array<{
    id: number;
    name: string;
    color?: string;
    description?: string;
  }>;
  like_count?: number;
  view_count?: number;
  hearts: number;
  created_at: number | string;
  updated_at: number | string;
  image?: {
    url: string;
  };
  image_url?: string;
  language: ArticleLanguage;
  publisher?: string;
  slug: string;
  tags: string[];
  series_id?: number | null;
  is_hearted: boolean;
}

// Article interface for frontend components (matches API response structure)
export interface Article {
  article_id: number;
  id: number;
  title: string;
  link?: string;
  description?: string;
  thumbnail?: string;
  pubDate?: string;
  categories?: Array<{
    id: number;
    name: string;
    color?: string;
    description?: string;
    type?: string;
  }>;
  language?: string;
  heart: number;
  like_count?: number;
  view_count?: number;
  comment_count?: number;
  bookmark_count?: number;
  author?: {
    username: string;
    name?: string;
    display_name?: string;
    X?: string;
    twitter_handle?: string;
    image?: string;
  };
  authors?: Array<{
    id?: number;
    username?: string;
    name?: string;
    display_name?: string;
    twitter_handle?: string;
  }>;
  co_authors?: string[];
  org?: {
    name: string;
    X?: string;
    image?: string;
  };
  registrar?: {
    id?: number;
    name?: string;
    username?: string;
    display_name?: string;
    X?: string;
    image?: string;
  };
  am_i_like: boolean;
  has_liked?: boolean;
  has_bookmarked?: boolean;
  state?: 'PUBLIC' | 'DRAFT' | 'PRIVATE';
  image?: {
    url: string;
  };
  image_url?: string;
  type?: 'external' | 'original';
  content?: string;
  content_type?: string;
  status?: string;
  difficulty?: string;
  reading_time?: number;
  is_featured?: boolean;
  is_public?: boolean;
  canonical_url?: string;
  original_url?: string;
  external_id?: string;
  source_name?: string;
  meta_title?: string;
  meta_description?: string;
  meta_keywords?: string;
  created_at?: number | string;
  updated_at?: number | string;
  published_at?: string;
  slug?: string;
  tags?: string[];
  author_name?: string;
}

export enum ArticleStatus {
  DRAFT = "draft",
  PUBLISHED = "published",
  ARCHIVED = "archived",
}

export enum ArticleCategory {
  TECHNOLOGY = "Technology",
  BUSINESS_STRATEGY = "Business Strategy",
  ECOSYSTEM = "Ecosystem",
  TUTORIAL = "Tutorial",
  NEWS = "News",
  RESEARCH = "Research",
}

export enum ArticleLanguage {
  EN = "EN",
  KO = "KO",
  ZH = "ZH",
  JA = "JA",
}

export enum ArticleType {
  EXTERNAL = "external",
  ORIGINAL = "original",
}

export interface ArticleStats {
  total_articles: number;
  public_articles: number;
  draft_articles: number;
  total_likes: number;
  articles_last_7_days: number;
  articles_last_30_days: number;
}