// client/src/services/rtkApi.js
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const baseQuery = fetchBaseQuery({
  baseUrl: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  prepareHeaders: (headers, { getState }) => {
    const token = getState()?.auth?.token || localStorage.getItem('token');
    
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    
    headers.set('Content-Type', 'application/json');
    return headers;
  },
});

// Custom base query with error handling
const customBaseQuery = async (args, api, extraOptions) => {
  try {
    const result = await baseQuery(args, api, extraOptions);
    
    // Handle errors
    if (result.error) {
      console.log('API Error:', result.error);
      
      // Handle 401 errors
      if (result.error.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    
    // Transform successful responses
    if (result.data) {
      // Your backend returns { success, data, message }
      // RTK Query expects the data directly
      return {
        ...result,
        data: result.data.data || result.data
      };
    }
    
    return result;
  } catch (error) {
    console.error('Custom base query error:', error);
    return { error: { status: 500, data: error.message } };
  }
};

export const api = createApi({
  reducerPath: 'api',
  baseQuery: customBaseQuery,
  tagTypes: ['Reflection', 'User', 'Insight'],
  endpoints: (builder) => ({
    // Auth endpoints
    register: builder.mutation({
      query: (credentials) => ({
        url: '/auth/register',
        method: 'POST',
        body: credentials,
      }),
    }),
    
    login: builder.mutation({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
    }),
    
    getMe: builder.query({
      query: () => '/auth/me',
      providesTags: ['User'],
    }),
    
    // User endpoints
    getUserProfile: builder.query({
      query: () => '/users/profile',
      providesTags: ['User'],
    }),
    
    updateUserProfile: builder.mutation({
      query: (userData) => ({
        url: '/users/profile',
        method: 'PUT',
        body: userData,
      }),
      invalidatesTags: ['User'],
    }),
    
    getDataUsage: builder.query({
      query: () => '/users/data-usage',
    }),
    
    // Reflection endpoints
    getReflections: builder.query({
      query: (params) => ({
        url: '/reflections',
        params,
      }),
      providesTags: ['Reflection'],
    }),
    
    getReflectionStats: builder.query({
      query: () => '/reflections/stats',
      providesTags: ['Reflection'],
    }),
    
    createReflection: builder.mutation({
      query: (reflection) => ({
        url: '/reflections',
        method: 'POST',
        body: reflection,
      }),
      invalidatesTags: ['Reflection'],
    }),
    
    updateReflection: builder.mutation({
      query: ({ id, ...reflection }) => ({
        url: `/reflections/${id}`,
        method: 'PUT',
        body: reflection,
      }),
      invalidatesTags: ['Reflection'],
    }),
    
    deleteReflection: builder.mutation({
      query: (id) => ({
        url: `/reflections/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Reflection'],
    }),
    
    // Insight endpoints
    getInsights: builder.query({
      query: (params) => ({
        url: '/insights',
        params,
      }),
      providesTags: ['Insight'],
    }),
    
    markInsightRead: builder.mutation({
      query: (id) => ({
        url: `/insights/${id}/read`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Insight'],
    }),
    
    // Health check
    getHealth: builder.query({
      query: () => '/health',
    }),
  }),
});

export const {
  useRegisterMutation,
  useLoginMutation,
  useGetMeQuery,
  useGetUserProfileQuery,
  useUpdateUserProfileMutation,
  useGetDataUsageQuery,
  useGetReflectionsQuery,
  useGetReflectionStatsQuery,
  useCreateReflectionMutation,
  useUpdateReflectionMutation,
  useDeleteReflectionMutation,
  useGetInsightsQuery,
  useMarkInsightReadMutation,
  useGetHealthQuery,
} = api;