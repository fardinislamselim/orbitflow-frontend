export enum UserRole {
  SUPER_ADMIN = "SUPER_ADMIN",
  ORG_OWNER = "ORG_OWNER",
  ORG_ADMIN = "ORG_ADMIN",
  PROJECT_MANAGER = "PROJECT_MANAGER",
  MEMBER = "MEMBER",
  CLIENT = "CLIENT",
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  meta: PaginationMeta;
}

export interface ApiErrorPayload {
  success: false;
  statusCode?: number;
  message?: string;
  error?: {
    code?: string;
    message?: string;
  };
  errors?: Array<{
    field?: string;
    message: string;
  }>;
}
