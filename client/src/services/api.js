// This file exports ONLY the RTK Query API
// For axios instance, use './axiosClient'

import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

/**
 * @typedef {Object} RootStateLike
 * @property {Object} [auth]
 * @property {string|null} [auth.token]
 */

/**
 * @typedef {Object} ApiBaseResponse
 * @property {boolean} [success]
 * @property {string} [message]
 * @property {string} [error]
 * @property {any} [data]
 * @property {any} [user]
 * @property {string} [token]
 */

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  prepareHeaders: (headers, { getState }) => {
    const state = /** @type {RootStateLike} */ (getState());
    const token = state?.auth?.token || localStorage.getItem('token');

    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    headers.set('Content-Type', 'application/json');
    return headers;
  },
  fetchFn: (input, init) =>
    fetch(input, {
      ...init,
      cache: 'no-store',
    }),
});

// Custom base query with error handling
/** @type {import('@reduxjs/toolkit/query').BaseQueryFn} */
const customBaseQuery = async (args, api, extraOptions) => {
  try {
    const result = await rawBaseQuery(args, api, extraOptions);

    if (result.error) {
      console.log('API Error:', result.error);

      if (result.error.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }

    return result;
  } catch (error) {
    console.error('Custom base query error:', error);
    return {
      error: {
        status: 500,
        data: error?.message || 'Unexpected API error',
      },
    };
  }
};

export const api = createApi({
  reducerPath: 'api',
  baseQuery: customBaseQuery,
  tagTypes: ['Reflection', 'User', 'Insight', 'UserStats', 'Resources', 'Stats'],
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

    // Reflection endpoints
    getReflections: builder.query({
      query: (params) => ({
        url: '/reflections',
        params: params || {},
      }),
      providesTags: ['Reflection'],
    }),

    getReflectionStats: builder.query({
      query: () => '/reflections/stats',
      providesTags: ['Reflection', 'Stats'],
    }),

    createReflection: builder.mutation({
      query: (reflection) => ({
        url: '/reflections',
        method: 'POST',
        body: reflection,
      }),
      invalidatesTags: ['Reflection', 'Stats', 'User'],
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
  useGetReflectionsQuery,
  useGetReflectionStatsQuery,
  useCreateReflectionMutation,
  useGetHealthQuery,
} = api;