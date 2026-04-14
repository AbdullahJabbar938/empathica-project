// src/types/react-tagcloud.d.ts
declare module 'react-tagcloud' {
  import { ReactElement } from 'react';
  
  export interface TagCloudProps {
    minSize: number;
    maxSize: number;
    tags: Array<{ value: string; count: number; [key: string]: any }>;
    colorOptions?: {
      luminosity?: string;
      hue?: string;
    };
    randomSeed?: string | number;
    shuffle?: boolean;
    disableRandomColor?: boolean;
    onClick?: (tag: any, event: MouseEvent) => void;
    renderer?: (tag: any, size: number, color: string) => ReactElement;
    className?: string;
    style?: React.CSSProperties;
  }
  
  const TagCloud: React.ComponentType<TagCloudProps>;
  export default TagCloud;
}