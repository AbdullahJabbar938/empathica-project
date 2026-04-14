// Common API response interface
export interface ApiResponse<T = any> {
  averageScore: number;
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  statusCode: number;
  timestamp: string;
}

// Paginated response
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

// Error response
export interface ApiError {
  status: number;
  data: {
    message: string;
    error?: string;
    validationErrors?: Record<string, string[]>;
  };
}

// User types
export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'student' | 'counselor' | 'admin';
  createdAt: string;
  updatedAt: string;
  profileImage?: string;
  university?: string;
  year?: number;
  major?: string;
}

// Reflection types
export interface Reflection {
  _id: string;
  userId: string;
  content: string;
  emotion: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  confidence: number;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  analysis: {
    keywords: string[];
    entities: string[];
    summary?: string;
    recommendations?: string[];
  };
}

// Auth types
export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface LoginResponse {
  user: User;
  token: string;
  refreshToken?: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role: 'student' | 'counselor';
  university?: string;
  year?: number;
  major?: string;
}