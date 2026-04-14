import { api } from './api';
import type { ApiResponse, PaginatedResponse } from '../types/api';

// Types
// In your reflectionService.ts or types file
// In your reflectionService.ts or types file
export interface Reflection {
  id: string;
  _id?: string; // Add this for MongoDB compatibility
  userId?: string;
  content: string;
  text?: string;
  emotion: string;
  emotionLabel?: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  confidence: number;
  tags: string[];
  createdAt: string;
  updatedAt?: string;
  date?: string;
  wordCount?: number;
  analysis?: {
    keywords: string[];
    entities: string[];
    summary?: string;
    recommendations?: string[];
  };
}

export interface CreateReflectionDto {
  content: string;
  tags?: string[];
}

export interface UpdateReflectionDto {
  content?: string;
  tags?: string[];
}

export interface ReflectionStats {
  emotionDistribution: Array<{
    emotion: string;
    count: number;
    avgScore: number;
  }>;
  timeline: Array<{
    date: string;
    avgScore: number;
    count: number;
  }>;
  weeklyPatterns: Array<{
    week: number;
    year: number;
    avgScore: number;
    dominantEmotion: string;
  }>;
  tagDistribution: Array<{
    tag: string;
    count: number;
  }>;
  totalReflections: number;
  streak: number;
  averageScore: number;
  dominantEmotion: string;
}

// Create reflection API endpoints
export const reflectionApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Create reflection
    createReflection: builder.mutation<ApiResponse<Reflection>, CreateReflectionDto>({
      query: (data) => ({
        url: '/reflections',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Reflection', 'Stats'],
    }),

    // Get all reflections with pagination
    getReflections: builder.query<
      ApiResponse<PaginatedResponse<Reflection>>,
      {
        page?: number;
        limit?: number;
        emotion?: string;
        startDate?: string;
        endDate?: string;
        tag?: string;
        sortBy?: string;
        sortOrder?: 'asc' | 'desc';
        search?: string;
      }
    >({
      query: (params) => ({
        url: '/reflections',
        params: {
          page: params.page || 1,
          limit: params.limit || 10,
          emotion: params.emotion,
          startDate: params.startDate,
          endDate: params.endDate,
          tag: params.tag,
          sortBy: params.sortBy,
          sortOrder: params.sortOrder,
          search: params.search,
        },
      }),
      providesTags: (result) => {
        const reflections = result?.data?.data;
        if (reflections) {
          return [
            ...reflections.map(({ id }) => ({ 
              type: 'Reflection' as const, 
              id 
            })),
            { type: 'Reflection', id: 'LIST' },
          ];
        }
        return [{ type: 'Reflection', id: 'LIST' }];
      },
    }),

    // Get single reflection
    getReflection: builder.query<ApiResponse<Reflection>, string>({
      query: (id) => `/reflections/${id}`,
      providesTags: (result, error, id) => [{ type: 'Reflection', id }],
    }),

    // Update reflection
    updateReflection: builder.mutation<
      ApiResponse<Reflection>,
      { id: string; data: UpdateReflectionDto }
    >({
      query: ({ id, data }) => ({
        url: `/reflections/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Reflection', id }],
    }),

    // Delete reflection
    deleteReflection: builder.mutation<ApiResponse<void>, string>({
      query: (id) => ({
        url: `/reflections/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'Reflection', id },
        { type: 'Reflection', id: 'LIST' },
        'Stats',
      ],
    }),

    // Get reflection statistics
    getReflectionStats: builder.query<ApiResponse<ReflectionStats>, void>({
      query: () => '/reflections/stats',
      providesTags: ['Stats'],
    }),

    // Re-analyze reflection with AI
    reanalyzeReflection: builder.mutation<ApiResponse<Reflection>, string>({
      query: (id) => ({
        url: `/reflections/${id}/reanalyze`,
        method: 'POST',
      }),
      invalidatesTags: (result, error, id) => [{ type: 'Reflection', id }, 'Stats'],
    }),

    // Export reflections
    exportReflections: builder.mutation<
      Blob,
      { format: 'csv' | 'json' | 'pdf'; filters?: Record<string, any> }
    >({
      query: ({ format, filters }) => ({
        url: '/reflections/export',
        method: 'GET',
        params: { format, ...filters },
        responseHandler: (response: Response) => response.blob(),
        cache: 'no-cache',
      }),
    }),

    // Bulk operations
    bulkDeleteReflections: builder.mutation<ApiResponse<{ deletedCount: number }>, string[]>({
      query: (ids) => ({
        url: '/reflections/bulk/delete',
        method: 'POST',
        body: { ids },
      }),
      invalidatesTags: ['Reflection', 'Stats'],
    }),

    bulkUpdateTags: builder.mutation<
      ApiResponse<{ updatedCount: number }>,
      { ids: string[]; tags: string[]; operation: 'add' | 'remove' | 'replace' }
    >({
      query: ({ ids, tags, operation }) => ({
        url: '/reflections/bulk/tags',
        method: 'POST',
        body: { ids, tags, operation },
      }),
      invalidatesTags: ['Reflection'],
    }),

    // Get reflection insights
    getReflectionInsights: builder.query<
      ApiResponse<{
        trends: Array<{
          period: string;
          emotion: string;
          frequency: number;
          avgConfidence: number;
        }>;
        recommendations: string[];
        patterns: Array<{
          pattern: string;
          description: string;
          confidence: number;
        }>;
      }>,
      { period?: 'week' | 'month' | 'year'; limit?: number }
    >({
      query: (params) => ({
        url: '/reflections/insights',
        params,
      }),
      providesTags: ['Stats'],
    }),

    // Analyze emotion timeline
    getEmotionTimeline: builder.query<
      ApiResponse<
        Array<{
          date: string;
          emotions: Record<string, number>;
          dominantEmotion: string;
          avgConfidence: number;
        }>
      >,
      { startDate: string; endDate: string; interval?: 'day' | 'week' | 'month' }
    >({
      query: (params) => ({
        url: '/reflections/timeline/emotions',
        params,
      }),
    }),

    // Get word cloud data
    getWordCloudData: builder.query<
      ApiResponse<Array<{ text: string; value: number }>>,
      { limit?: number; minFrequency?: number }
    >({
      query: (params) => ({
        url: '/reflections/analytics/wordcloud',
        params,
      }),
    }),
  }),
});

// Export hooks
export const {
  useCreateReflectionMutation,
  useGetReflectionsQuery,
  useGetReflectionQuery,
  useUpdateReflectionMutation,
  useDeleteReflectionMutation,
  useGetReflectionStatsQuery,
  useReanalyzeReflectionMutation,
  useExportReflectionsMutation,
  useBulkDeleteReflectionsMutation,
  useBulkUpdateTagsMutation,
  useGetReflectionInsightsQuery,
  useGetEmotionTimelineQuery,
  useGetWordCloudDataQuery,
} = reflectionApi;