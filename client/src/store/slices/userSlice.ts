// src/store/slices/userSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { api } from '../../services/api';
import { User, UpdateProfileData, ChangePasswordData, PrivacySettings } from '../../types/user.types';

interface UserState {
  user: User | null;
  loading: boolean;
  error: string | null;
  success: string | null;
  dataUsage: any;
}

const initialState: UserState = {
  user: null,
  loading: false,
  error: null,
  success: null,
  dataUsage: null,
};

// Update profile
export const updateProfile = createAsyncThunk(
  'user/updateProfile',
  async (data: UpdateProfileData, { rejectWithValue }) => {
    try {
      // If using RTK Query with injected endpoints
      if ('injectEndpoints' in api) {
        // You would use the mutation endpoint instead
        const response = await fetch('/api/users/profile', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify(data),
        });
        
        if (!response.ok) {
          throw new Error('Update failed');
        }
        
        const result = await response.json();
        return result.data;
      } else {
        // Traditional axios/fetch API
        const response = await fetch('/api/users/profile', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify(data),
        });
        
        if (!response.ok) {
          throw new Error('Update failed');
        }
        
        const result = await response.json();
        return result.data;
      }
    } catch (error: any) {
      return rejectWithValue(error.message || 'Update failed');
    }
  }
);

// Change password
export const changePassword = createAsyncThunk(
  'user/changePassword',
  async (data: ChangePasswordData, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/users/change-password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Password change failed');
      }
      
      const result = await response.json();
      return result;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Password change failed');
    }
  }
);

// Update notification preferences
export const updateNotifications = createAsyncThunk(
  'user/updateNotifications',
  async (notifications: any, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/users/notifications', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ notifications }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update notifications');
      }
      
      const result = await response.json();
      return result.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update notifications');
    }
  }
);

// Update privacy settings
export const updatePrivacySettings = createAsyncThunk(
  'user/updatePrivacySettings',
  async (settings: PrivacySettings, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/users/privacy', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ settings }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update privacy settings');
      }
      
      const result = await response.json();
      return result.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update privacy settings');
    }
  }
);

// Export data (GDPR right to access)
export const exportData = createAsyncThunk(
  'user/exportData',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/users/export-data', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      
      if (!response.ok) {
        throw new Error('Export failed');
      }
      
      const blob = await response.blob();
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `empathica-data-${Date.now()}.zip`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      return 'Data exported successfully';
    } catch (error: any) {
      return rejectWithValue(error.message || 'Export failed');
    }
  }
);

// Delete account (GDPR right to erasure)
export const deleteAccount = createAsyncThunk(
  'user/deleteAccount',
  async (_, { rejectWithValue, dispatch }) => {
    try {
      const response = await fetch('/api/users/account', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      
      if (!response.ok) {
        throw new Error('Deletion failed');
      }
      
      // Clear local storage and redirect
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      dispatch(clearUser());
      
      window.location.href = '/login';
      
      return 'Account deleted successfully';
    } catch (error: any) {
      return rejectWithValue(error.message || 'Deletion failed');
    }
  }
);

// Clear user data
export const clearUserData = createAsyncThunk(
  'user/clearData',
  async (category: string | undefined, { rejectWithValue }) => { // Fixed parameter order
    try {
      const url = category 
        ? `/api/users/data?category=${encodeURIComponent(category)}`
        : '/api/users/data';
      
      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to clear data');
      }
      
      const result = await response.json();
      return result;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to clear data');
    }
  }
);

// Get data usage statistics
export const getDataUsage = createAsyncThunk(
  'user/getDataUsage',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/users/data-usage', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to get data usage');
      }
      
      const result = await response.json();
      return result.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to get data usage');
    }
  }
);

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    clearMessages: (state) => {
      state.error = null;
      state.success = null;
    },
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
    },
    clearUser: (state) => {
      state.user = null;
    },
    updateUserData: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Update Profile
      .addCase(updateProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.success = 'Profile updated successfully';
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Change Password
      .addCase(changePassword.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = null;
      })
      .addCase(changePassword.fulfilled, (state) => {
        state.loading = false;
        state.success = 'Password changed successfully';
      })
      .addCase(changePassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Update Notifications
      .addCase(updateNotifications.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = null;
      })
      .addCase(updateNotifications.fulfilled, (state, action) => {
        state.loading = false;
        if (state.user) {
          state.user.notifications = action.payload;
        }
        state.success = 'Notification preferences saved';
      })
      .addCase(updateNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Update Privacy Settings
      .addCase(updatePrivacySettings.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = null;
      })
      .addCase(updatePrivacySettings.fulfilled, (state, action) => {
        state.loading = false;
        if (state.user) {
          state.user.privacySettings = action.payload;
        }
        state.success = 'Privacy settings saved';
      })
      .addCase(updatePrivacySettings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Export Data
      .addCase(exportData.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = null;
      })
      .addCase(exportData.fulfilled, (state) => {
        state.loading = false;
        state.success = 'Data export initiated. Check your downloads.';
      })
      .addCase(exportData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Delete Account
      .addCase(deleteAccount.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = null;
      })
      .addCase(deleteAccount.fulfilled, (state) => {
        state.loading = false;
        state.user = null;
      })
      .addCase(deleteAccount.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Clear Data
      .addCase(clearUserData.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = null;
      })
      .addCase(clearUserData.fulfilled, (state) => {
        state.loading = false;
        state.success = 'Data cleared successfully';
      })
      .addCase(clearUserData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Get Data Usage
      .addCase(getDataUsage.pending, (state) => {
        state.loading = true;
      })
      .addCase(getDataUsage.fulfilled, (state, action) => {
        state.loading = false;
        state.dataUsage = action.payload;
      })
      .addCase(getDataUsage.rejected, (state) => {
        state.loading = false;
      });
  },
});

export const { clearMessages, setUser, clearUser, updateUserData } = userSlice.actions;
export default userSlice.reducer;