import { api } from './api';

export interface User {
  _id: string;
  name: string;
  email: string;
  bio?: string;
  role: 'student' | 'admin' | 'counselor';
  preferences?: {
    notifications?: boolean;
    theme?: 'light' | 'dark';
    emailUpdates?: boolean;
    privacyLevel?: 'public' | 'private' | 'anonymous';
  };
  createdAt: string;
  updatedAt: string;
  lastLogin?: string;
}

export interface UserStats {
  totalReflections: number;
  streak: number;
  totalInsights: number;
  resourcesAccessed: number;
}

export const userApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getUser: builder.query({
      query: () => '/users/profile',
      providesTags: ['User'],
    }),
    
    getUserStats: builder.query({
      query: () => '/users/stats',
      providesTags: ['UserStats'],
    }),
    
    updateProfile: builder.mutation({
      query: (data) => ({
        url: '/users/profile',
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['User'],
    }),
    
    exportData: builder.mutation({
      query: ({ format }) => ({
        url: `/users/export?format=${format}`,
        method: 'GET',
        responseHandler: (response: Response) => response.blob(),
        cache: 'no-cache',
      }),
    }),
    
    deleteAccount: builder.mutation({
      query: () => ({
        url: '/users/account',
        method: 'DELETE',
      }),
      invalidatesTags: ['User'],
    }),
  }),
});

export const {
  useGetUserQuery,
  useGetUserStatsQuery,
  useUpdateProfileMutation,
  useExportDataMutation,
  useDeleteAccountMutation,
} = userApi;