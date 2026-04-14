// src/utils/lazyLoading.tsx
import React, { lazy, Suspense, ComponentType, useEffect, useState } from 'react';
import { 
  CircularProgress, 
  Box, 
  Typography,
  Button,
  Alert,
  SxProps,
  Theme,
} from '@mui/material';
import { ErrorOutline, Refresh } from '@mui/icons-material';

// Loading fallback component
export const LoadingFallback: React.FC<{ 
  height?: string; 
  message?: string;
  fullScreen?: boolean;
}> = ({ 
  height = '400px', 
  message = 'Loading...',
  fullScreen = false 
}) => {
  const containerStyle: SxProps<Theme> = fullScreen ? {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    bgcolor: 'background.default',
    zIndex: 9999,
  } : {
    height,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  };

  return (
    <Box sx={containerStyle}>
      <CircularProgress size={fullScreen ? 60 : 40} />
      <Typography 
        variant="body2" 
        color="text.secondary" 
        sx={{ mt: 2 }}
      >
        {message}
      </Typography>
    </Box>
  );
};

// Error boundary for lazy components
interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

export class LazyLoadErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null,
      errorInfo: null 
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { 
      hasError: true, 
      error,
      errorInfo: null
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.setState({
      error,
      errorInfo
    });
    
    // Log error to analytics service
    console.error('LazyLoadErrorBoundary caught an error:', error, errorInfo);
    
    // You can send to error tracking service here
    // Sentry.captureException(error, { extra: errorInfo });
  }

  handleRetry = () => {
    this.setState({ 
      hasError: false, 
      error: null,
      errorInfo: null 
    });
    
    // Force reload the component
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <Box
          sx={{
            p: 4,
            textAlign: 'center',
            bgcolor: 'background.paper',
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'error.light',
          }}
        >
          <ErrorOutline 
            sx={{ 
              fontSize: 60, 
              color: 'error.main',
              mb: 2 
            }} 
          />
          <Typography variant="h6" gutterBottom color="error">
            Failed to load component
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            {this.state.error?.message || 'An unexpected error occurred'}
          </Typography>
          <Alert 
            severity="info" 
            sx={{ 
              mb: 2, 
              textAlign: 'left',
              '& .MuiAlert-message': { width: '100%' }
            }}
          >
            <Typography variant="caption" component="div">
              <strong>Component Stack:</strong>
            </Typography>
            <Typography 
              variant="caption" 
              component="pre" 
              sx={{ 
                mt: 1,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-all',
                fontSize: '0.7rem',
              }}
            >
              {this.state.errorInfo?.componentStack}
            </Typography>
          </Alert>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
            <Button
              variant="contained"
              startIcon={<Refresh />}
              onClick={this.handleRetry}
            >
              Retry
            </Button>
            <Button
              variant="outlined"
              onClick={() => window.location.href = '/'}
            >
              Go Home
            </Button>
          </Box>
        </Box>
      );
    }

    return this.props.children;
  }
}

// Lazy load heavy components with retry logic
const lazyWithRetry = (componentImport: () => Promise<any>, retries = 3) => {
  return lazy(() => 
    componentImport().catch((error) => {
      if (retries > 0) {
        // Retry after delay
        return new Promise((resolve) => {
          setTimeout(() => {
            resolve(lazyWithRetry(componentImport, retries - 1) as any);
          }, 1000);
        });
      }
      throw error;
    })
  );
};

// Lazy loaded components
export const LazyCalendarHeatmap = lazyWithRetry(() => 
  import('../components/dashboard/CalendarHeatmap')
);

export const LazyWordCloud = lazyWithRetry(() => 
  import('../components/dashboard/WordCloud')
);

export const LazyDataPrivacyDashboard = lazyWithRetry(() => 
  import('../components/profile/DataPrivacyDashboard')
);

export const LazyResources = lazyWithRetry(() => 
  import('../pages/Resources')
);

export const LazyProfile = lazyWithRetry(() => 
  import('../pages/Profile')
);

export const LazyDashboard = lazyWithRetry(() => 
  import('../pages/Dashboard')
);

export const LazyJournal = lazyWithRetry(() => 
  import('../pages/Journal')
);

// IMPORTANT: Changed from 'History' to 'history' to match casing
export const LazyHistory = lazyWithRetry(() => 
  import('../pages/history')
);

export const LazyInsights = lazyWithRetry(() => 
  import('../pages/Insights')
);

// HOC for lazy loading with error boundary
export const withLazyLoad = <P extends object>(
  Component: React.ComponentType<P>,
  options: {
    fallbackHeight?: string;
    fallbackMessage?: string;
    withErrorBoundary?: boolean;
  } = {}
) => {
  const {
    fallbackHeight = '400px',
    fallbackMessage = 'Loading component...',
    withErrorBoundary = true,
  } = options;

  const LazyComponent: React.FC<P> = (props) => {
    const component = (
      <Suspense 
        fallback={
          <LoadingFallback 
            height={fallbackHeight} 
            message={fallbackMessage} 
          />
        }
      >
        <Component {...props} />
      </Suspense>
    );

    if (withErrorBoundary) {
      return (
        <LazyLoadErrorBoundary>
          {component}
        </LazyLoadErrorBoundary>
      );
    }

    return component;
  };

  // Copy display name for debugging
  LazyComponent.displayName = `LazyLoad(${Component.displayName || Component.name || 'Component'})`;

  return LazyComponent;
};

// Prefetch strategy for important components
export const prefetchComponents = () => {
  const prefetchMap: Record<string, () => void> = {
    '/dashboard': () => {
      import('../pages/Dashboard');
      import('../components/dashboard/CalendarHeatmap');
      import('../components/dashboard/WordCloud');
    },
    '/journal': () => import('../pages/Journal'),
    '/profile': () => import('../pages/Profile'),
    '/resources': () => import('../pages/Resources'),
    '/insights': () => import('../pages/Insights'),
    '/history': () => import('../pages/history'), // Updated casing
  };

  // Prefetch based on user behavior
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const component = entry.target.getAttribute('data-prefetch');
        if (component && prefetchMap[component]) {
          prefetchMap[component]();
          observer.unobserve(entry.target);
        }
      }
    });
  });

  // Add prefetch hints to navigation
  document.querySelectorAll('[data-prefetch]').forEach(el => {
    observer.observe(el);
  });

  return observer;
};

// Progressive loading for large lists
export const useProgressiveLoading = <T,>(
  items: T[],
  batchSize = 20,
  initialBatch = 20
) => {
  const [loadedItems, setLoadedItems] = useState<T[]>([]);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    setLoadedItems(items.slice(0, initialBatch));
    setHasMore(items.length > initialBatch);
  }, [items, initialBatch]);

  const loadMore = () => {
    const nextBatch = items.slice(
      loadedItems.length,
      loadedItems.length + batchSize
    );
    
    setLoadedItems(prev => [...prev, ...nextBatch]);
    setHasMore(loadedItems.length + nextBatch.length < items.length);
  };

  return {
    items: loadedItems,
    hasMore,
    loadMore,
    total: items.length,
    loadedCount: loadedItems.length,
  };
};