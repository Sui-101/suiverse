export interface CategoryRequest {
    name: string;
    type: CategoryType;
  }
  
  export interface CategoryUpdateRequest {
    name: string;
  }
  
  export interface CategoryResponse {
    id: number;
    name: string;
    type: string;
    created_at: string;
    updated_at: string;
  }
  
  export type Category = CategoryResponse;
  
  export enum CategoryType {
    PROJECT = "project",
    ARTICLE = "article",
  }
  