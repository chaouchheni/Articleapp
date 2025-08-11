// src/types/index.ts
export interface User {
  email: string;
  sub: string;
  idToken: string;
  accessToken: string;
  refreshToken?: string;
}

export interface Article {
  id: number;
  title: string;
  content: string;
  author: string;
  created_at: string;
  updated_at: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  count?: number;
  message?: string;
}

export interface ApiError {
  error: string;
  message?: string;
  details?: any;
}