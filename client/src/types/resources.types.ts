// src/types/resources.types.ts
export type ResourceCategory = 
  | 'all' 
  | 'university' 
  | 'crisis' 
  | 'therapeutic' 
  | 'educational' 
  | 'mindfulness' 
  | 'financial';

export interface Resource {
  id: string;
  title: string;
  description: string;
  category: ResourceCategory;
  type:
    | 'service'
    | 'hotline'
    | 'app'
    | 'organization'
    | 'directory'
    | 'article'
    | 'video'
    | 'exercise';
  url: string;
  phone?: string;
  text?: string;
  hours?: string;
  free: boolean;
  verified: boolean;
  tags: string[];
  rating?: number;
  distance?: string;
  languages?: string[];
  accessibility?: string[];
  lastUpdated?: Date;
  usageCount?: number;

  isBookmarked?: boolean;
  duration?: string;
  difficulty?: string;
  author?: string;
  publishedDate?: string;
  completion?: number;
  viewCount?: number;
}