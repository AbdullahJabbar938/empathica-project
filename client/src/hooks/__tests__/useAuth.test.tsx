// src/hooks/__tests__/useAuth.test.tsx
import { configureStore } from '@reduxjs/toolkit';
import authReducer, { login, logout, AuthState } from '../../store/slices/authSlice';

describe('useAuth Hook Tests', () => {
  test('logout action clears auth state', () => {
    const preloadedState: AuthState = {
      user: { 
        _id: '1', 
        name: 'Test User', 
        email: 'test@test.com',
        role: 'student',
        createdAt: '2024-01-01',
      },
      token: 'test-token',
      refreshToken: 'test-refresh-token', // Added this
      isAuthenticated: true,
      loading: false,
      error: null,
      initialized: true,
    };

    const store = configureStore({
      reducer: { auth: authReducer },
      preloadedState: { auth: preloadedState },
    });

    // Initial state
    let state = store.getState().auth;
    expect(state.isAuthenticated).toBe(true);
    expect(state.user?.name).toBe('Test User');
    expect(state.refreshToken).toBe('test-refresh-token'); // Verify refreshToken exists
    
    // Dispatch logout
    store.dispatch(logout());
    
    // Check updated state
    state = store.getState().auth;
    expect(state.isAuthenticated).toBe(false);
    expect(state.user).toBeNull();
    expect(state.token).toBeNull();
    expect(state.refreshToken).toBeNull(); // Verify refreshToken is cleared
  });

  test('login action updates auth state', async () => {
    const store = configureStore({
      reducer: { auth: authReducer },
    });

    // Initial state
    let state = store.getState().auth;
    expect(state.isAuthenticated).toBe(false);
    expect(state.user).toBeNull();
    expect(state.loading).toBe(false);
    expect(state.refreshToken).toBeNull(); // Verify refreshToken starts null
    
    // Dispatch login - this will trigger the async thunk
    const loginPromise = store.dispatch(login({
      email: 'test@university.edu',
      password: 'password123',
    }));
    
    // Check loading state immediately
    state = store.getState().auth;
    expect(state.loading).toBe(true);
    
    // Wait for the async operation to complete
    await loginPromise;
    
    // Check updated state
    state = store.getState().auth;
    expect(state.loading).toBe(false);
    expect(state.isAuthenticated).toBe(true);
    expect(state.user?.email).toBe('test@university.edu');
    expect(state.user?.role).toBe('student');
    expect(state.token).toBe('mock-token'); // From the mock in authSlice
    // Note: refreshToken might still be null unless set by login
  });

  test('login handles loading state correctly', async () => {
    const store = configureStore({
      reducer: { auth: authReducer },
    });

    // Create a promise that we can resolve manually
    let resolveLogin: (value: any) => void;
    const loginPromise = new Promise((resolve) => {
      resolveLogin = resolve;
    });

    // Mock the login thunk to use our controlled promise
    jest.spyOn(store, 'dispatch').mockImplementation(() => loginPromise as any);

    // Dispatch login
    store.dispatch(login({ email: 'test@test.com', password: 'password' }));
    
    // Check loading state
    const loadingState = store.getState().auth;
    expect(loadingState.loading).toBe(true);
  });
});