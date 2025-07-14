export interface CategoryRequest {
    name: string;
    slug: string;
    description?: string;
    parent_id?: number;
    type: CategoryType;
  }
  
  export interface CategoryResponse {
    category_id: number;
    name: string;
    slug: string;
    description?: string;
    parent_id?: number;
    type: CategoryType;
    created_at: number;
  }
  
  export enum CategoryType {
    PROJECT = 0,
    ARTICLE = 1,
  }
  