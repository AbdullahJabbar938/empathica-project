// src/components/auth/PrivateRoute.tsx
import React, { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { CircularProgress, Box, Typography, Button } from '@mui/material';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { logout } from '../../store/slices/authSlice';
import { http } from '../../services/http'; // Use HTTP service instead

interface PrivateRouteProps {
  children: React.ReactNode;
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const dispatch = useAppDispatch();
  
  const { isAuthenticated: reduxAuthenticated, initialized, loading: reduxLoading } = useAppSelector((state) => state.auth);
  
  const [localIsAuthenticated, setLocalIsAuthenticated] = useState<boolean | null>(null);
  const [localLoading, setLocalLoading] = useState(true);
  const [checkTimeout, setCheckTimeout] = useState(false);
  
  // Check for debug mode in URL
  const debugMode = searchParams.has('debug');

  console.log('PrivateRoute state:', { 
    reduxAuthenticated, 
    localIsAuthenticated,
    initialized, 
    reduxLoading,
    localLoading,
    debugMode,
    pathname: location.pathname 
  });

  // Enhanced auth check with timeout protection
  useEffect(() => {
    let mounted = true;
    let timeoutId: NodeJS.Timeout;

    const checkAuth = async () => {
      try {
        // Set a timeout to prevent hanging
        timeoutId = setTimeout(() => {
          if (mounted) {
            console.log('Auth check timeout - forcing check');
            setCheckTimeout(true);
            
            // Use cached token if available
            const token = localStorage.getItem('token');
            if (token) {
              console.log('Using cached token due to timeout');
              setLocalIsAuthenticated(true);
              setLocalLoading(false);
            } else {
              setLocalIsAuthenticated(false);
              setLocalLoading(false);
            }
          }
        }, 5000); // 5 second timeout

        // Check localStorage first
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');

        console.log('LocalStorage check:', { 
          token: !!token, 
          user: !!userData 
        });

        if (!token) {
          throw new Error('No token found');
        }

        // Verify token with backend using HTTP service
        await http.get('/auth/verify');
        
        if (mounted) {
          clearTimeout(timeoutId);
          setLocalIsAuthenticated(true);
          setLocalLoading(false);
        }
      } catch (error: any) {
        if (mounted) {
          clearTimeout(timeoutId);
          console.error('Auth check failed:', error);
          
          // Clear invalid auth data
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          dispatch(logout());
          
          setLocalIsAuthenticated(false);
          setLocalLoading(false);
          setCheckTimeout(true);
          
          // Only redirect if not already on login page
          if (!location.pathname.includes('/login')) {
            navigate('/login', { 
              replace: true,
              state: { 
                from: location.pathname,
                error: error.message || 'Session expired. Please login again.'
              }
            });
          }
        }
      }
    };

    // Only run auth check if not already authenticated in Redux
    if (!reduxAuthenticated || debugMode) {
      checkAuth();
    } else {
      setLocalIsAuthenticated(true);
      setLocalLoading(false);
    }

    return () => {
      mounted = false;
      clearTimeout(timeoutId);
    };
  }, [dispatch, navigate, location.pathname, reduxAuthenticated, debugMode]);

  // DEBUG: Bypass auth only if debug mode is explicitly enabled
  if (debugMode) {
    console.log('DEBUG MODE: Bypassing authentication via URL parameter');
    return <>{children}</>;
  }

  // Determine final authentication state
  const finalAuthenticated = reduxAuthenticated || localIsAuthenticated === true;
  const finalLoading = reduxLoading || localLoading;

  // If auth never initializes, show error after timeout
  if (!initialized && checkTimeout && !finalAuthenticated) {
    console.error('Auth initialization timeout');
    return (
      <Box 
        display="flex" 
        flexDirection="column" 
        justifyContent="center" 
        alignItems="center" 
        minHeight="100vh"
        p={3}
      >
        <CircularProgress />
        <Box mt={2} textAlign="center">
          <Typography variant="body1" gutterBottom>
            Authentication is taking longer than expected.
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            Please check if the backend server is running on port 5000.
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 2 }}>
            <Button
              variant="contained"
              onClick={() => {
                localStorage.clear();
                window.location.href = '/login';
              }}
            >
              Clear Storage & Retry
            </Button>
            <Button
              variant="outlined"
              onClick={() => window.location.reload()}
            >
              Refresh Page
            </Button>
          </Box>
        </Box>
      </Box>
    );
  }

  // Show loading spinner while checking auth
  if (finalLoading || (!initialized && !checkTimeout)) {
    console.log('Showing loading spinner');
    return (
      <Box 
        display="flex" 
        flexDirection="column"
        justifyContent="center" 
        alignItems="center" 
        minHeight="100vh"
        data-testid="loading-spinner"
      >
        <CircularProgress />
        <Box mt={2} textAlign="center">
          <Typography variant="body1">Checking authentication...</Typography>
          <Typography variant="body2" color="text.secondary">
            This may take a moment
          </Typography>
        </Box>
      </Box>
    );
  }

  // Redirect to login if not authenticated
  if (!finalAuthenticated) {
    console.log('Redirecting to login from:', location.pathname);
    // Save the attempted URL to redirect back after login
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  // Render children if authenticated
  console.log('User authenticated, rendering:', location.pathname);
  return <>{children}</>;
};

export default PrivateRoute;