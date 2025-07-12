import { ImageResponse } from "./image";
import { OrganizationBriefRequest } from "./organization";
import { SeriesBriefResponse } from "./series";
import { TwitterUserResponse, UserResponse } from "./user";

export enum ArticleStatus {
  DRAFT = 0,
  PUBLIC = 1,
  PRIVATE = 2,
  DELETED = 3
}

export interface ArticleRequest {
  title: string;
  link: string;
  image_uuid: string;
  org: OrganizationBriefRequest;
  categories: ArticleCategoryRequest[];
  authors: ArticleAuthorRequest[];
}

export interface ArticleResponse {
  article_id: number;
  title: string;
  status: ArticleStatus;
  link: string;
  image: ImageResponse;
  registrar: UserResponse;
  org: OrganizationBriefRequest;
  categories: ArticleCategoryResponse[];
  authors: TwitterUserResponse[];
  like_cnt: number;
  series_list: SeriesBriefResponse[];
}

export interface ArticleBriefResponse {
  article_id: number;
  image: ImageResponse;
  title: string;
}

export interface ArticleCategoryRequest {
  category_id: string;
}

export interface ArticleCategoryResponse {
  category_id: string;
}

export interface ArticleAuthorRequest {
  user_id?: number;
  twitter_id?: string;
}

export interface ArticleUpdateRequest {
  title?: string;
  link?: string;
  image_uuid?: string;
  // Add other updatable fields as needed
}

export interface ArticleStatusUpdateRequest {
  status: ArticleStatus;
}
