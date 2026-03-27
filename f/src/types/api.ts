export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}
export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  page: number;
  total: number;
  perPage: number;
}
