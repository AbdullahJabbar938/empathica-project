import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Box } from '@mui/material';

interface VirtualizedListProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  itemHeight?: number;
  height?: number | string;
  width?: number | string;
  overscanCount?: number;
}

const VirtualizedList = <T,>({
  items,
  renderItem,
  itemHeight = 50,
  height = 400,
  width = '100%',
  overscanCount = 3,
}: VirtualizedListProps<T>) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(0);

  // Update container height on resize
  useEffect(() => {
    const updateHeight = () => {
      if (containerRef.current) {
        setContainerHeight(containerRef.current.clientHeight);
      }
    };

    updateHeight();
    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, []);

  // Calculate visible items
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscanCount);
  const endIndex = Math.min(
    items.length - 1,
    Math.floor((scrollTop + containerHeight) / itemHeight) + overscanCount
  );

  // Handle scroll
  const handleScroll = useCallback(() => {
    if (containerRef.current) {
      setScrollTop(containerRef.current.scrollTop);
    }
  }, []);

  // Add scroll listener
  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, [handleScroll]);

  return (
    <Box
      ref={containerRef}
      sx={{
        width: width,
        height: height,
        overflowY: 'auto',
        position: 'relative',
      }}
    >
      {/* Spacer div to give the list proper height */}
      <Box sx={{ height: items.length * itemHeight }}>
        {/* Render visible items */}
        {items.slice(startIndex, endIndex + 1).map((item, relativeIndex) => {
          const absoluteIndex = startIndex + relativeIndex;
          return (
            <Box
              key={absoluteIndex}
              sx={{
                position: 'absolute',
                top: absoluteIndex * itemHeight,
                left: 0,
                right: 0,
                height: itemHeight,
              }}
            >
              {renderItem(item, absoluteIndex)}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

export default VirtualizedList;