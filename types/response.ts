export interface PagingResult<T> {
  idx: number;
  size: number;
  total: number;
  items: T[];
}

export interface ApiResponse<T> {
  error: string;
  result: T;
}
