// src/components/common/LazyLoadComponents.tsx
import React, { lazy, Suspense, useState } from 'react';
import { CircularProgress, Box, Button, Typography } from '@mui/material';

// Lazy load heavy components
export const LazyCalendarHeatmap = lazy(() => import('../dashboard/CalendarHeatmap'));
export const LazyWordCloud = lazy(() => import('../dashboard/WordCloud'));
export const LazyResources = lazy(() => import('../../pages/Resources'));
export const LazyProfile = lazy(() => import('../../pages/Profile'));

// Loading fallback component
interface LoadingFallbackProps {
  height?: string;
  message?: string;
}

export const LoadingFallback: React.FC<LoadingFallbackProps> = ({ 
  height = '200px', 
  message = 'Loading...' 
}) => (
  <Box 
    sx={{ 
      display: 'flex', 
      flexDirection: 'column',
      alignItems: 'center', 
      justifyContent: 'center', 
      height,
      width: '100%',
    }}
  >
    <CircularProgress />
    {message && (
      <Box sx={{ mt: 2 }}>
        <Typography variant="body2" color="text.secondary">
          {message}
        </Typography>
      </Box>
    )}
  </Box>
);

// HOC for lazy loading
export const withLazyLoad = <P extends object>(
  Component: React.ComponentType<P>
) => {
  const LazyComponent: React.FC<P> = (props) => (
    <Suspense fallback={<LoadingFallback />}>
      <Component {...props} />
    </Suspense>
  );
  
  return LazyComponent;
};

// Error boundary for lazy components
export class LazyLoadErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback?: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Lazy load error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Typography color="error" gutterBottom>
            Failed to load component
          </Typography>
          <Button 
            variant="outlined" 
            onClick={() => this.setState({ hasError: false })}
          >
            Retry
          </Button>
        </Box>
      );
    }

    return this.props.children;
  }
}

// Helper hook for progressive loading
export const useProgressiveLoad = <T,>(
  items: T[],
  batchSize = 10,
  initialLoad = 20
) => {
  const [loadedCount, setLoadedCount] = useState(initialLoad);

  const loadMore = () => {
    setLoadedCount(prev => Math.min(prev + batchSize, items.length));
  };

  return {
    visibleItems: items.slice(0, loadedCount),
    loadMore,
    hasMore: loadedCount < items.length,
    loadedCount,
    totalCount: items.length,
  };
};