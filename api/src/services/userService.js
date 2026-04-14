import api from './api';

const userService = {
  // Get current user profile
  getProfile: async () => {
    try {
      const response = await api.get('/users/profile');
      return response.data;
    } catch (error) {
      console.error('Get profile error:', error);
      throw error;
    }
  },

  // Update user profile
  updateProfile: async (userData) => {
    try {
      const response = await api.put('/users/profile', userData);
      return response.data;
    } catch (error) {
      console.error('Update profile error:', error);
      throw error;
    }
  },

  // Get data usage stats
  getDataUsage: async () => {
    try {
      const response = await api.get('/users/data-usage');
      return response.data;
    } catch (error) {
      console.error('Get data usage error:', error);
      // Return default data for demo
      return {
        success: true,
        data: {
          storageUsed: 0,
          storageLimit: 10,
          lastBackup: new Date().toISOString(),
          totalEntries: 0
        }
      };
    }
  },

  // Export user data
  exportData: async (format = 'json') => {
    try {
      const response = await api.get(`/users/export?format=${format}`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Export data error:', error);
      throw error;
    }
  },

  // Delete account
  deleteAccount: async () => {
    try {
      const response = await api.delete('/users/account');
      return response.data;
    } catch (error) {
      console.error('Delete account error:', error);
      throw error;
    }
  }
};

export default userService;