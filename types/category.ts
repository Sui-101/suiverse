export enum CategoryType {
    PROJECT = 0,
    ARTICLE = 1
}
  
export interface CategoryRequest {
    category_id: string;
    category_type: CategoryType;
}

export interface Category {
    category_id: string;
    category_type: CategoryType;
}
  
  