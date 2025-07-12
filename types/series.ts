import {ArticleBriefResponse} from "./article";

export interface SeriesRequest {
    name: string;
    description: string;
    article_ids: number[];
}
  
export interface SeriesResponse {
    id: number;
    name: string;
    description: string;
    articles: ArticleBriefResponse[];
}
  
export interface SeriesBriefResponse {
    series_id: number;
    name: string;
}
  
export interface SeriesAddArticleRequest {
    article_id: number;
}
  