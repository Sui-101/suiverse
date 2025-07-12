
export interface PaginationResponse<T> {
    data: T[];
    page: number;
    size: number;
    total: number;
}
  

export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    message?: string;
}