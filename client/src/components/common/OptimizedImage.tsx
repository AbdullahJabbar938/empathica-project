// src/components/common/OptimizedImage.tsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Box, 
  Skeleton, 
  Fade,
  Typography,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { 
  BrokenImage as BrokenImageIcon,
  ImageSearch as ImageSearchIcon,
} from '@mui/icons-material';

interface OptimizedImageProps {
  src: string;
  alt: string;
  width?: string | number;
  height?: string | number;
  objectFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
  priority?: boolean;
  className?: string;
  lazy?: boolean;
  placeholder?: React.ReactNode;
  fallback?: React.ReactNode;
  quality?: number;
  sizes?: string;
  onLoad?: () => void;
  onError?: () => void;
  style?: React.CSSProperties;
}

const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  width = '100%',
  height = 'auto',
  objectFit = 'cover',
  priority = false,
  className,
  lazy = true,
  placeholder,
  fallback,
  quality = 85,
  sizes = '100vw',
  onLoad,
  onError,
  style,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));
  
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [intersecting, setIntersecting] = useState(false);
  const [placeholderVisible, setPlaceholderVisible] = useState(true);
  
  const imgRef = useRef<HTMLImageElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const retryCountRef = useRef(0);
  const maxRetries = 3;

  // Calculate optimized src based on device and quality
  const getOptimizedSrc = useCallback(() => {
    if (!src) return '';
    
    // For external URLs, return as-is (could implement Cloudinary/Imgix here)
    if (src.startsWith('http')) {
      // Add quality parameter if supported
      if (src.includes('?')) {
        return `${src}&q=${quality}&w=${isMobile ? 480 : isTablet ? 768 : 1200}`;
      }
      return `${src}?q=${quality}&w=${isMobile ? 480 : isTablet ? 768 : 1200}`;
    }
    
    return src;
  }, [src, quality, isMobile, isTablet]);

  const optimizedSrc = getOptimizedSrc();

  // Intersection Observer for lazy loading
  useEffect(() => {
    if (!lazy || priority || intersecting) {
      return;
    }

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && imgRef.current) {
            setIntersecting(true);
            observerRef.current?.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '50px',
        threshold: 0.01,
      }
    );

    if (imgRef.current) {
      observerRef.current.observe(imgRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [lazy, priority, intersecting]);

  // Handle image load
  const handleLoad = useCallback(() => {
    setLoaded(true);
    setError(false);
    
    // Fade out placeholder after image is loaded
    setTimeout(() => {
      setPlaceholderVisible(false);
    }, 300);
    
    onLoad?.();
  }, [onLoad]);

  // Handle image error with retry logic
  const handleError = useCallback(() => {
    if (retryCountRef.current < maxRetries) {
      retryCountRef.current += 1;
      
      // Retry after exponential backoff
      setTimeout(() => {
        if (imgRef.current) {
          imgRef.current.src = `${optimizedSrc}&retry=${retryCountRef.current}`;
        }
      }, 1000 * Math.pow(2, retryCountRef.current));
    } else {
      setError(true);
      setLoaded(false);
      onError?.();
    }
  }, [optimizedSrc, onError]);

  // Preload important images
  useEffect(() => {
    if (priority && !loaded && !error) {
      const img = new Image();
      img.src = optimizedSrc;
      img.onload = handleLoad;
      img.onerror = handleError;
    }
  }, [priority, optimizedSrc, handleLoad, handleError, loaded, error]);

  const shouldLoad = priority || !lazy || intersecting;

  const skeletonStyle = {
    width,
    height,
    ...style,
  };

  const imageStyle: React.CSSProperties = {
    width: '100%',
    height: '100%',
    objectFit,
    opacity: loaded ? 1 : 0,
    transition: 'opacity 0.3s ease-in-out',
    position: 'absolute',
    top: 0,
    left: 0,
  };

  const containerStyle: React.CSSProperties = {
    position: 'relative',
    width,
    height,
    overflow: 'hidden',
    borderRadius: theme.shape.borderRadius,
    backgroundColor: theme.palette.mode === 'dark' ? '#1a1a1a' : '#f5f5f5',
    ...style,
  };

  // Custom placeholder
  const renderPlaceholder = () => {
    if (placeholder) return React.isValidElement(placeholder) ? placeholder : <>{placeholder}</>;
    
    return (
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'background.default',
        }}
      >
        <ImageSearchIcon 
          sx={{ 
            fontSize: 40, 
            color: 'text.secondary',
            opacity: 0.5,
          }} 
        />
      </Box>
    );
  };

  // Custom fallback
  const renderFallback = () => {
    if (fallback) return React.isValidElement(fallback) ? fallback : <>{fallback}</>;
    
    return (
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'background.default',
          color: 'text.secondary',
          textAlign: 'center',
          p: 2,
        }}
      >
        <BrokenImageIcon sx={{ fontSize: 48, mb: 1 }} />
        <Typography variant="body2">
          {alt || 'Image failed to load'}
        </Typography>
      </Box>
    );
  };

  return (
    <Box
      className={className}
      style={containerStyle}
      sx={{
        '&::before': {
          content: '""',
          display: 'block',
          paddingTop: typeof height === 'string' && height.includes('%') 
            ? '100%' 
            : undefined,
        },
      }}
    >
      {/* Placeholder/Skeleton */}
      <Fade in={placeholderVisible && !loaded && !error}>
        <Box sx={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}>
          <Skeleton
            variant="rectangular"
            width="100%"
            height="100%"
            animation="wave"
            sx={{
              transform: 'none', // Remove scale transformation
            }}
          />
          {renderPlaceholder()}
        </Box>
      </Fade>

      {/* Error state */}
      {error && (
        <Fade in={error}>
          <Box>{renderFallback()}</Box>
        </Fade>
      )}

      {/* Actual image */}
      {shouldLoad && !error && (
        <img
          ref={imgRef}
          src={optimizedSrc}
          alt={alt}
          loading={lazy && !priority ? 'lazy' : 'eager'}
          decoding={priority ? 'sync' : 'async'}
          onLoad={handleLoad}
          onError={handleError}
          style={imageStyle}
          sizes={sizes}
          crossOrigin="anonymous"
        />
      )}
    </Box>
  );
};

// HOC for image optimization with additional features
export const withImageOptimization = <P extends OptimizedImageProps>(
  Component: React.ComponentType<P>
) => {
  const OptimizedComponent: React.FC<P> = (props) => {
    const [isWebPSupported, setIsWebPSupported] = useState(false);

    useEffect(() => {
      // Check WebP support
      const canvas = document.createElement('canvas');
      if (canvas.getContext && canvas.getContext('2d')) {
        setIsWebPSupported(
          canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0
        );
      }
    }, []);

    // Convert to WebP if supported
    const getWebPSrc = (src: string) => {
      if (!isWebPSupported || !src) return src;
      
      if (src.includes('?')) {
        return `${src}&format=webp`;
      }
      return `${src}?format=webp`;
    };

    return (
      <Component
        {...props}
        src={getWebPSrc(props.src)}
      />
    );
  };

  OptimizedComponent.displayName = `WithImageOptimization(${Component.displayName || Component.name || 'Component'})`;

  return OptimizedComponent;
};

// OptimizedImage with WebP support
export default withImageOptimization(OptimizedImage);

// Avatar component with image optimization
export const OptimizedAvatar: React.FC<{
  src?: string;
  alt?: string;
  size?: number;
  fallback?: React.ReactNode;
}> = ({ src, alt = '', size = 40, fallback }) => {
  return (
    <Box
      sx={{
        width: size,
        height: size,
        position: 'relative',
        borderRadius: '50%',
        overflow: 'hidden',
      }}
    >
      {src ? (
        <OptimizedImage
          src={src}
          alt={alt}
          width={size}
          height={size}
          objectFit="cover"
          lazy={false}
          fallback={fallback}
        />
      ) : (
        fallback || (
          <Box
            sx={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              fontSize: size * 0.4,
              fontWeight: 'bold',
            }}
          >
            {alt?.charAt(0)?.toUpperCase() || 'U'}
          </Box>
        )
      )}
    </Box>
  );
};

// Background image with optimization
export const OptimizedBackground: React.FC<{
  src: string;
  children?: React.ReactNode;
  overlay?: boolean;
  overlayOpacity?: number;
  position?: string;
  repeat?: string;
  size?: string;
}> = ({ 
  src, 
  children, 
  overlay = false,
  overlayOpacity = 0.5,
  position = 'center',
  repeat = 'no-repeat',
  size = 'cover',
}) => {
  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <OptimizedImage
        src={src}
        alt="Background"
        width="100%"
        height="100%"
        objectFit="cover"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: -1,
          backgroundPosition: position,
          backgroundRepeat: repeat,
          backgroundSize: size,
        }}
        priority
      />
      
      {overlay && (
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            bgcolor: `rgba(0, 0, 0, ${overlayOpacity})`,
            zIndex: -1,
          }}
        />
      )}
      
      <Box sx={{ position: 'relative', zIndex: 1 }}>
        {children}
      </Box>
    </Box>
  );
};