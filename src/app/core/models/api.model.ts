/** Standard API response envelope matching the backend contract */
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
}

export interface ApiListResponse<T> {
  success: boolean;
  data: T[];
  meta: PageMeta;
  timestamp: string;
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    field?: string;
    violations?: FieldViolation[];
  };
  timestamp: string;
}

export interface FieldViolation {
  field: string;
  message: string;
}

export interface PageMeta {
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface PageRequest {
  page?: number;
  size?: number;
  sort?: string;
}
