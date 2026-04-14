import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../../services/api';

interface DashboardStats {
  totalReflections: number;
  streak: number;
  averageScore: number;
  dominantEmotion: string;
  emotionDistribution: Array<{ emotion: string; count: number; percentage: number }>;
  timeline: Array<{ date: string; avgScore: number; count: number }>;
  totalInsights: number;
  resourcesAccessed: number;
}

interface DashboardState {
  stats: DashboardStats | null;
  loading: boolean;
  error: string | null;
}

const initialState: DashboardState = {
  stats: null,
  loading: false,
  error: null,
};

// ✅ Use fetch directly instead of api.get
export const fetchDashboardStats = createAsyncThunk(
  'dashboard/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      
      // Fetch reflection stats
      const reflectionsResponse = await fetch('/api/reflections/stats', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      // Fetch user stats
      const userResponse = await fetch('/api/users/stats', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (!reflectionsResponse.ok || !userResponse.ok) {
        throw new Error('Failed to fetch stats');
      }
      
      const reflectionsData = await reflectionsResponse.json();
      const userData = await userResponse.json();
      
      return {
        ...reflectionsData.data,
        totalInsights: userData.data?.totalInsights || 0,
        resourcesAccessed: userData.data?.resourcesAccessed || 0,
      };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch dashboard stats');
    }
  }
);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearStats: (state) => {
      state.stats = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload;
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearStats } = dashboardSlice.actions;
export default dashboardSlice.reducer;