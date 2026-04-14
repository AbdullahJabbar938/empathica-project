import React, { Suspense, ComponentType, ReactNode } from 'react';
import { Box, CircularProgress } from '@mui/material';

interface LazyLoadProps {
  children: ReactNode;
  fallback?: ReactNode;
  minHeight?: string | number;
}

const DefaultFallback = ({ minHeight = '200px' }: { minHeight?: string | number }) => (
  <Box
    sx={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: minHeight,
    }}
  >
    <CircularProgress />
  </Box>
);

export const LazyLoad: React.FC<LazyLoadProps> = ({
  children,
  fallback,
  minHeight = '200px',
}) => {
  return (
    <Suspense fallback={fallback || <DefaultFallback minHeight={minHeight} />}>
      {children}
    </Suspense>
  );
};

// Higher Order Component for lazy loading
export function withLazyLoad<T extends object>(
  Component: ComponentType<T>,
  fallback?: ReactNode
) {
  const LazyLoadedComponent = (props: T) => (
    <LazyLoad fallback={fallback}>
      <Component {...props} />
    </LazyLoad>
  );

  LazyLoadedComponent.displayName = `LazyLoaded(${Component.displayName || Component.name})`;
  return LazyLoadedComponent;
}

// Hook for preloading components
export function usePreload() {
  const preloaded = React.useRef<Record<string, Promise<any>>>({});

  const preloadComponent = (importFn: () => Promise<any>, key: string) => {
    if (!preloaded.current[key]) {
      preloaded.current[key] = importFn();
    }
    return preloaded.current[key];
  };

  const preloadRoute = (route: string) => {
    switch (route) {
      case '/dashboard':
        return preloadComponent(() => import('../../pages/Dashboard'), 'dashboard');
      case '/journal':
        return preloadComponent(() => import('../../pages/Journal'), 'journal');
      case '/history':
        return preloadComponent(() => import('../../pages/history'), 'history'); // ← FIXED: lowercase
      case '/insights':
        return preloadComponent(() => import('../../pages/Insights'), 'insights');
      default:
        return Promise.resolve();
    }
  };

  return { preloadRoute };
}