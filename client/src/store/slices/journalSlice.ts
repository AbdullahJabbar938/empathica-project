import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Reflection, CreateReflectionDto } from '../../services/reflectionService';
import toast from 'react-hot-toast';

interface JournalState {
  reflections: Reflection[];
  currentReflection: Reflection | null;
  stats: any;
  loading: boolean;
  error: string | null;
  success: boolean;
  pagination: {
    page: number;
    totalPages: number;
    totalItems: number;
  };
}

const initialState: JournalState = {
  reflections: [],
  currentReflection: null,
  stats: null,
  loading: false,
  error: null,
  success: false,
  pagination: {
    page: 1,
    totalPages: 1,
    totalItems: 0,
  },
};

// Async thunks
export const createReflection = createAsyncThunk(
  'journal/create',
  async (reflectionData: CreateReflectionDto, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/reflections', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(reflectionData),
      });

      if (!response.ok) {
        throw new Error('Failed to create reflection');
      }

      const data = await response.json();
      return data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create reflection');
    }
  }
);

export const fetchReflections = createAsyncThunk(
  'journal/fetchAll',
  async (params: { page?: number; limit?: number } = {}, { rejectWithValue }) => {
    try {
      const queryParams = new URLSearchParams();
      if (params?.page) queryParams.set('page', params.page.toString());
      if (params?.limit) queryParams.set('limit', params.limit.toString());

      const response = await fetch(`/api/reflections?${queryParams}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch reflections');
      }

      const data = await response.json();
      return data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch reflections');
    }
  }
);

export const fetchReflectionStats = createAsyncThunk(
  'journal/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/reflections/stats', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch stats');
      }

      const data = await response.json();
      return data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch stats');
    }
  }
);

// Helper function to get reflection ID (works with both id and _id)
const getReflectionId = (reflection: Reflection): string => {
  return reflection.id || reflection._id || '';
};

const journalSlice = createSlice({
  name: 'journal',
  initialState,
  reducers: {
    clearCurrent: (state) => {
      state.currentReflection = null;
      state.success = false;
    },
    clearError: (state) => {
      state.error = null;
    },
    setReflections: (state, action: PayloadAction<Reflection[]>) => {
      state.reflections = action.payload;
    },
    addReflection: (state, action: PayloadAction<Reflection>) => {
      state.reflections.unshift(action.payload);
      state.currentReflection = action.payload;
    },
    updateReflection: (state, action: PayloadAction<Reflection>) => {
      const index = state.reflections.findIndex(
        (r) => getReflectionId(r) === getReflectionId(action.payload)
      );
      if (index !== -1) {
        state.reflections[index] = action.payload;
      }
      if (state.currentReflection && getReflectionId(state.currentReflection) === getReflectionId(action.payload)) {
        state.currentReflection = action.payload;
      }
    },
    deleteReflection: (state, action: PayloadAction<string>) => {
      state.reflections = state.reflections.filter(
        (r) => getReflectionId(r) !== action.payload
      );
      if (state.currentReflection && getReflectionId(state.currentReflection) === action.payload) {
        state.currentReflection = null;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Create reflection
      .addCase(createReflection.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(createReflection.fulfilled, (state, action) => {
        state.loading = false;
        state.currentReflection = action.payload;
        state.reflections.unshift(action.payload);
        state.success = true;
        toast.success('Reflection saved successfully!');
      })
      .addCase(createReflection.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.success = false;
        toast.error(action.payload as string);
      })

      // Fetch reflections
      .addCase(fetchReflections.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReflections.fulfilled, (state, action) => {
        state.loading = false;
        state.reflections = action.payload.data || action.payload;
        if (action.payload.pagination) {
          state.pagination = action.payload.pagination;
        }
      })
      .addCase(fetchReflections.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Fetch stats
      .addCase(fetchReflectionStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReflectionStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload;
      })
      .addCase(fetchReflectionStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  clearCurrent,
  clearError,
  setReflections,
  addReflection,
  updateReflection,
  deleteReflection,
} = journalSlice.actions;

export default journalSlice.reducer;