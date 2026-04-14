import { api } from './api';

export interface Resource {
  id: string;
  title: string;
  description: string;
  category: string;
  type: string;
  duration?: string;
  difficulty?: string;
  tags: string[];
  url?: string;
  author?: string;
  publishedDate?: string;
  isBookmarked: boolean;
  completion?: number;
  viewCount?: number;
}

export const resourceApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getResources: builder.query({
      query: (params) => ({
        url: '/resources',
        params,
      }),
      providesTags: ['Resources'],
    }),
    
    getResourceById: builder.query({
      query: (id) => `/resources/${id}`,
      providesTags: (result, error, id) => [{ type: 'Resources', id }],
    }),
    
    bookmarkResource: builder.mutation({
      query: (id) => ({
        url: `/resources/${id}/bookmark`,
        method: 'POST',
      }),
      invalidatesTags: ['Resources'],
    }),
    
    getUserResourceProgress: builder.query({
      query: () => '/resources/user/progress',
      providesTags: ['Resources'],
    }),
    
    trackResourceView: builder.mutation({
      query: (id) => ({
        url: `/resources/${id}/view`,
        method: 'POST',
      }),
    }),
  }),
});

export const {
  useGetResourcesQuery,
  useGetResourceByIdQuery,
  useBookmarkResourceMutation,
  useGetUserResourceProgressQuery,
  useTrackResourceViewMutation,
} = resourceApi;