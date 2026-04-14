import { useEffect } from 'react';
import { useAppDispatch } from '../store/hooks';
import { setToken, logout } from '../store/slices/authSlice';
import { authApi } from '../services/authService';

/**
 * Hook to handle API authentication interceptor
 * - Refreshes token when expired
 * - Handles auto-logout on 401 errors
 */
export function useApiInterceptor() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const checkTokenExpiry = () => {
      const token = localStorage.getItem('token');
      if (!token) return;

      try {
        // Decode JWT token to check expiry
        const payload = JSON.parse(atob(token.split('.')[1]));
        const expiryTime = payload.exp * 1000; // Convert to milliseconds
        const currentTime = Date.now();
        const timeUntilExpiry = expiryTime - currentTime;

        // If token expires in less than 5 minutes, refresh it
        if (timeUntilExpiry < 5 * 60 * 1000 && timeUntilExpiry > 0) {
          dispatch(authApi.endpoints.refreshToken.initiate())
            .unwrap()
            .then((response) => {
              if (response.success && response.data?.token) {
                dispatch(setToken(response.data.token));
              }
            })
            .catch(() => {
              // If refresh fails, logout
              dispatch(logout());
            });
        }

        // If token is expired, logout immediately
        if (timeUntilExpiry <= 0) {
          dispatch(logout());
        }
      } catch (error) {
        console.error('Error checking token expiry:', error);
      }
    };

    // Check token expiry every minute
    const interval = setInterval(checkTokenExpiry, 60 * 1000);
    
    // Initial check
    checkTokenExpiry();

    return () => clearInterval(interval);
  }, [dispatch]);
}