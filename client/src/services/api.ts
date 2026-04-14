import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_BASE_URL =
  process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export type BaseResponse<T = any> = {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
  user?: any;
  token?: string;
};

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  prepareHeaders: (headers, { getState }) => {
    const token =
      (getState() as any)?.auth?.token || localStorage.getItem('token');

    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    headers.set('Content-Type', 'application/json');
    return headers;
  },
  fetchFn: (input, init) => {
    return fetch(input, {
      ...init,
      cache: 'no-store',
    });
  },
});

const baseQuery = async (args: any, api: any, extraOptions: any) => {
  const result = await rawBaseQuery(args, api, extraOptions);

  if (result.error && result.error.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  return result;
};

export const api = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: ['User', 'Reflection', 'Stats', 'Resources', 'Insight', 'UserStats'],
  endpoints: (builder) => ({
    login: builder.mutation<BaseResponse, { email: string; password: string }>({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
    }),

    register: builder.mutation<BaseResponse, { name: string; email: string; password: string }>({
      query: (body) => ({
        url: '/auth/register',
        method: 'POST',
        body,
      }),
    }),

    getMe: builder.query<BaseResponse, void>({
      query: () => '/auth/me',
      providesTags: ['User'],
    }),

    getHealth: builder.query<BaseResponse, void>({
      query: () => '/health',
    }),

    getUserProfile: builder.query<BaseResponse, void>({
      query: () => '/users/profile',
      providesTags: ['User'],
    }),

    updateUserProfile: builder.mutation<BaseResponse, any>({
      query: (userData) => ({
        url: '/users/profile',
        method: 'PUT',
        body: userData,
      }),
      invalidatesTags: ['User'],
    }),

    getDataUsage: builder.query<BaseResponse, void>({
      query: () => '/users/data-usage',
      providesTags: ['User'],
    }),

    createReflection: builder.mutation<
      BaseResponse,
      { text?: string; content?: string; tags?: string[] }
    >({
      query: (body) => ({
        url: '/reflections',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Reflection', 'Stats'],
    }),

    getReflections: builder.query<
      BaseResponse,
      {
        page?: number;
        limit?: number;
        emotion?: string;
        startDate?: string;
        endDate?: string;
        search?: string;
      } | void
    >({
      query: (params) => ({
        url: '/reflections',
        params: params || {},
      }),
      providesTags: ['Reflection'],
    }),

    getReflectionById: builder.query<BaseResponse, string>({
      query: (id) => `/reflections/${id}`,
      providesTags: ['Reflection'],
    }),

    deleteReflection: builder.mutation<BaseResponse, string>({
      query: (id) => ({
        url: `/reflections/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Reflection', 'Stats'],
    }),

    updateReflection: builder.mutation<
      BaseResponse,
      { id: string; body: { text?: string; tags?: string[] } }
    >({
      query: ({ id, body }) => ({
        url: `/reflections/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Reflection', 'Stats'],
    }),

    reanalyzeReflection: builder.mutation<BaseResponse, string>({
      query: (id) => ({
        url: `/reflections/${id}/reanalyze`,
        method: 'POST',
      }),
      invalidatesTags: ['Reflection', 'Stats'],
    }),

    getReflectionStats: builder.query<BaseResponse, Record<string, any> | void>({
      query: (params) => ({
        url: '/reflections/stats',
        params: params || {},
      }),
      providesTags: ['Stats'],
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useGetMeQuery,
  useGetHealthQuery,
  useGetUserProfileQuery,
  useUpdateUserProfileMutation,
  useGetDataUsageQuery,
  useCreateReflectionMutation,
  useGetReflectionsQuery,
  useGetReflectionByIdQuery,
  useDeleteReflectionMutation,
  useUpdateReflectionMutation,
  useReanalyzeReflectionMutation,
  useGetReflectionStatsQuery,
} = api;