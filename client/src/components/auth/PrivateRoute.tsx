// src/components/auth/PrivateRoute.tsx
import React, { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Box, CircularProgress, Typography, Button } from '@mui/material';

interface PrivateRouteProps {
  children: React.ReactNode;
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    let timeoutId: NodeJS.Timeout;

    const checkAuth = async () => {
      try {
        // Set a timeout to prevent hanging
        timeoutId = setTimeout(() => {
          if (mounted) {
            console.log('Auth check timeout - forcing check');
            // Force re-check or use cached auth
            if (localStorage.getItem('token')) {
              // Use cached token
              setIsAuthenticated(true);
              setLoading(false);
            } else {
              setIsAuthenticated(false);
              setLoading(false);
            }
          }
        }, 5000); // 5 second timeout

        // Create a simple fetch request (no api dependency)
        const token = localStorage.getItem('token');
        if (!token) {
          throw new Error('No token found');
        }

        const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
        const response = await fetch(`${baseUrl}/api/auth/verify`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error('Authentication failed');
        }

        if (mounted) {
          clearTimeout(timeoutId);
          setIsAuthenticated(true);
          setLoading(false);
        }
      } catch (error) {
        if (mounted) {
          clearTimeout(timeoutId);
          console.error('Auth check failed:', error);
          setIsAuthenticated(false);
          setLoading(false);
          // Redirect to login
          navigate('/login', { replace: true, state: { from: location.pathname } });
        }
      }
    };

    checkAuth();

    return () => {
      mounted = false;
      clearTimeout(timeoutId);
    };
  }, [navigate, location.pathname]);

  // Show loading state
  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          bgcolor: 'background.default',
        }}
      >
        <CircularProgress size={60} />
        <Typography variant="h6" sx={{ mt: 3, color: 'text.secondary' }}>
          Checking authentication...
        </Typography>
        <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
          Please wait while we verify your session
        </Typography>
      </Box>
    );
  }

  // Redirect if not authenticated
  if (isAuthenticated === false) {
    return (
      <Navigate 
        to="/login" 
        replace 
        state={{ 
          from: location.pathname,
          message: 'Please login to access this page'
        }} 
      />
    );
  }

  // Render children if authenticated
  return <>{children}</>;
};

export default PrivateRoute;