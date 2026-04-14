import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

export interface Insight {
  id: string;
  _id?: string;  // MongoDB compatibility
  type: 'pattern' | 'trend' | 'recommendation' | 'summary';
  title: string;
  content: string;
  confidence: number;
  emotionTags: string[];
  timeRange: string;
  createdAt: string;
  isRead: boolean;
  priority: 'high' | 'medium' | 'low';
}

interface InsightState {
  insights: Insight[];
  stats: {
    total: number;
    unread: number;
    byType: Array<{ _id: string; count: number }>;
    byPriority: { high: number; medium: number; low: number };
    averageConfidence: number;
  } | null;
  loading: boolean;
  generating: boolean;
  error: string | null;
  lastGenerated: string | null;
}

const initialState: InsightState = {
  insights: [],
  stats: null,
  loading: false,
  generating: false,
  error: null,
  lastGenerated: null,
};

// Helper function to get auth headers
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
  };
};

// ✅ Real API call to fetch insights
export const fetchInsights = createAsyncThunk(
  'insights/fetch',
  async (params: { type?: string; timeRange?: string; limit?: number } = {}, { rejectWithValue }) => {
    try {
      const queryString = new URLSearchParams(params as any).toString();
      const url = `/api/insights${queryString ? `?${queryString}` : ''}`;
      
      const response = await fetch(url, {
        headers: getAuthHeaders(),
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch insights');
      }
      
      const data = await response.json();
      return data.data?.insights || data.data || [];
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch insights');
    }
  }
);

// ✅ Real API call to fetch insight stats
export const fetchInsightStats = createAsyncThunk(
  'insights/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/insights/stats', {
        headers: getAuthHeaders(),
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch insight stats');
      }
      
      const data = await response.json();
      return data.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch insight stats');
    }
  }
);

// ✅ Real API call to generate new insights
export const generateInsights = createAsyncThunk(
  'insights/generate',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/insights/generate', {
        method: 'POST',
        headers: getAuthHeaders(),
      });
      
      if (!response.ok) {
        throw new Error('Failed to generate insights');
      }
      
      const data = await response.json();
      return data.data || [];
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to generate insights');
    }
  }
);

// ✅ Real API call to mark insight as read
export const markInsightAsRead = createAsyncThunk(
  'insights/markRead',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/insights/${id}/read`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
      });
      
      if (!response.ok) {
        throw new Error('Failed to mark insight as read');
      }
      
      const data = await response.json();
      return data.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to mark insight as read');
    }
  }
);

// ✅ Real API call to delete insight
export const deleteInsight = createAsyncThunk(
  'insights/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/insights/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete insight');
      }
      
      return id;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to delete insight');
    }
  }
);

const insightSlice = createSlice({
  name: 'insights',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearInsights: (state) => {
      state.insights = [];
    },
    resetInsights: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      // Fetch Insights
      .addCase(fetchInsights.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInsights.fulfilled, (state, action: PayloadAction<Insight[]>) => {
        state.loading = false;
        state.insights = action.payload;
      })
      .addCase(fetchInsights.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Fetch Stats
      .addCase(fetchInsightStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInsightStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload;
      })
      .addCase(fetchInsightStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Generate Insights
      .addCase(generateInsights.pending, (state) => {
        state.generating = true;
        state.error = null;
      })
      .addCase(generateInsights.fulfilled, (state, action: PayloadAction<Insight[]>) => {
        state.generating = false;
        state.insights = [...action.payload, ...state.insights];
        state.lastGenerated = new Date().toISOString();
      })
      .addCase(generateInsights.rejected, (state, action) => {
        state.generating = false;
        state.error = action.payload as string;
      })
      
      // Mark as Read
      .addCase(markInsightAsRead.fulfilled, (state, action: PayloadAction<Insight>) => {
        const index = state.insights.findIndex(i => (i.id === action.payload.id || i._id === action.payload._id));
        if (index !== -1) {
          state.insights[index].isRead = true;
        }
        if (state.stats) {
          state.stats.unread = Math.max(0, state.stats.unread - 1);
        }
      })
      .addCase(markInsightAsRead.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      
      // Delete Insight
      .addCase(deleteInsight.fulfilled, (state, action: PayloadAction<string>) => {
        state.insights = state.insights.filter(i => i.id !== action.payload && i._id !== action.payload);
      })
      .addCase(deleteInsight.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearInsights, resetInsights } = insightSlice.actions;
export default insightSlice.reducer;