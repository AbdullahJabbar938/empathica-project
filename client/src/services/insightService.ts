import { api } from './api';

export interface Insight {
  _id: string;
  title: string;
  content: string;
  type: 'pattern' | 'trend' | 'recommendation' | 'summary';
  confidence: number;
  priority: 'high' | 'medium' | 'low';
  isRead: boolean;
  emotionTags: string[];
  timeRange: string;
  createdAt: string;
}

export const insightApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getInsights: builder.query({
      query: (params?: { type?: string; timeRange?: string; limit?: number }) => ({
        url: '/insights',
        params: params || {},
      }),
      providesTags: ['Insight'],
    }),
    
    getInsightStats: builder.query({
      query: () => '/insights/stats',
      providesTags: ['Insight'],
    }),
    
    generateInsights: builder.mutation({
      query: () => ({
        url: '/insights/generate',
        method: 'POST',
      }),
      invalidatesTags: ['Insight'],
    }),
    
    markInsightAsRead: builder.mutation({
      query: (id: string) => ({
        url: `/insights/${id}/read`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Insight'],
    }),
  }),
});

export const {
  useGetInsightsQuery,
  useGetInsightStatsQuery,
  useGenerateInsightsMutation,
  useMarkInsightAsReadMutation,
} = insightApi;