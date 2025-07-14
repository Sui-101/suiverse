// Backend response format
export interface BackendResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: string;
  };
  meta?: {
    page: number;
    per_page: number;
    total: number;
    total_pages: number;
  };
}

// Keep the old ApiResponse for gradual migration
export interface ApiResponse<T> {
  error: string;
  result: T;
}
