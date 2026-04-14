// src/store/slices/__tests__/authSlice.test.ts
import authReducer, { 
  login, 
  logout, 
  clearError, 
  setToken, 
  setUser,
  setRefreshToken,
  AuthState,
  User 
} from '../authSlice';

const initialState: AuthState = {
  user: null,
  token: null,
  refreshToken: null,
  isAuthenticated: false,
  loading: false,
  error: null,
  initialized: false,
};

const mockUser: User = {
  _id: '1',
  name: 'Test User',
  email: 'test@test.com',
  role: 'student',
  createdAt: new Date().toISOString(),
  streak: 5,
  reflectionCount: 10,
  lastLogin: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  stats: {
    totalReflections: 10,
    averageMood: 7.5,
    consistencyScore: 80,
    totalWords: 500,
    mostFrequentEmotion: 'joy',
    longestStreak: 5,
  },
  preferences: {
    notifications: true,
    theme: 'light',
    emailUpdates: true,
    privacyLevel: 'public',
    bio: 'Test bio',
  },
};

describe('authSlice', () => {
  describe('reducers', () => {
    it('should handle logout', () => {
      const state: AuthState = {
        ...initialState,
        user: mockUser,
        token: 'test-token',
        refreshToken: 'test-refresh-token',
        isAuthenticated: true,
        initialized: true,
      };

      const result = authReducer(state, logout());

      expect(result.user).toBeNull();
      expect(result.token).toBeNull();
      expect(result.refreshToken).toBeNull();
      expect(result.isAuthenticated).toBe(false);
    });

    it('should handle clearError', () => {
      const state: AuthState = { 
        ...initialState, 
        error: 'Some error' 
      };
      const result = authReducer(state, clearError());

      expect(result.error).toBeNull();
    });

    it('should handle setToken', () => {
      const token = 'new-token';
      const result = authReducer(initialState, setToken(token));

      expect(result.token).toBe(token);
    });

    it('should handle setRefreshToken', () => {
      const refreshToken = 'new-refresh-token';
      const result = authReducer(initialState, setRefreshToken(refreshToken));

      expect(result.refreshToken).toBe(refreshToken);
    });

    it('should handle setUser', () => {
      const result = authReducer(initialState, setUser(mockUser));

      expect(result.user).toEqual(mockUser);
      expect(result.isAuthenticated).toBe(true);
    });
  });

  describe('extraReducers', () => {
    it('should handle login.pending', () => {
      const action = { type: login.pending.type };
      const result = authReducer(initialState, action);

      expect(result.loading).toBe(true);
      expect(result.error).toBeNull();
    });

    it('should handle login.fulfilled', () => {
      const user = mockUser;
      const token = 'test-token';
      const action = { 
        type: login.fulfilled.type, 
        payload: { user, token } 
      };
      const result = authReducer(initialState, action);

      expect(result.loading).toBe(false);
      expect(result.user).toEqual(user);
      expect(result.token).toBe(token);
      expect(result.isAuthenticated).toBe(true);
      expect(result.initialized).toBe(true);
    });

    it('should handle login.rejected', () => {
      const action = { 
        type: login.rejected.type, 
        error: { message: 'Login failed' }
      };
      const result = authReducer(initialState, action);

      expect(result.loading).toBe(false);
      expect(result.error).toBe('Login failed');
    });
  });
});