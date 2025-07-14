export interface PaginationResponse<T> {
    items: T[];
    total: number;
    page: number;
    page_size: number;
    has_next: boolean;
}