import toast from 'react-hot-toast';
import { isRejectedWithValue } from '@reduxjs/toolkit';
import type { Middleware } from '@reduxjs/toolkit';

// Define the error structure
interface SerializedError {
  status?: number;
  data?: {
    message?: string;
    error?: string;
    errors?: Record<string, string[]>;
    validationErrors?: Record<string, string[]>;
  };
  error?: string;
  message?: string;
  meta?: {
    request?: {
      url?: string;
    };
    baseUrl?: string;
  };
}

export const rtkQueryErrorLogger: Middleware = () => (next) => (action) => {
  if (isRejectedWithValue(action)) {
    const error = action.payload as SerializedError;
    
    // Handle different error types
    if (error?.status === 401) {
      toast.error('Session expired. Please login again.');
      // Clear auth state and redirect to login
      localStorage.removeItem('token');
      window.location.href = '/login';
    } else if (error?.status === 403) {
      toast.error('You do not have permission to perform this action.');
    } else if (error?.status === 404) {
      toast.error('Resource not found.');
    } else if (error?.status === 422) {
      // Validation errors
      const errors = error.data?.errors || error.data?.validationErrors;
      if (errors) {
        Object.values(errors).forEach((errorArray: any) => {
          if (Array.isArray(errorArray)) {
            errorArray.forEach((err: string) => toast.error(err));
          }
        });
      } else {
        toast.error(error.data?.message || 'Validation error');
      }
    } else if (error?.status === 500) {
      toast.error('Server error. Please try again later.');
    } else if (error?.data?.message) {
      toast.error(error.data.message);
    } else if (error?.error) {
      toast.error(error.error);
    } else {
      toast.error('An error occurred. Please try again.');
    }
    
    // Log error for debugging
    if (process.env.NODE_ENV === 'development') {
      // Build URL safely with fallbacks
      const baseUrl = error?.meta?.baseUrl || '';
      const requestUrl = error?.meta?.request?.url || '';
      const fullUrl = baseUrl && requestUrl ? baseUrl + requestUrl : 'Unknown URL';
      
      console.error('API Error:', {
        status: error?.status,
        data: error?.data,
        message: error?.message,
        url: fullUrl,
      });
    }
  }

  return next(action);
};