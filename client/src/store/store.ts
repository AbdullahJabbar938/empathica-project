import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import authReducer from './slices/authSlice';
import { api } from '../services/api';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [api.reducerPath]: api.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore non-serializable values in auth state (dates)
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE', 'auth/setUser', 'auth/login/fulfilled'],
        ignoredPaths: [
          'auth.user.lastLogin', 
          'auth.user.createdAt', 
          'auth.user.updatedAt',
          'auth.user.stats', // Allow stats object
        ],
      },
    }).concat(api.middleware),
  devTools: process.env.NODE_ENV !== 'production',
});

// Optional: Setup listeners for refetching on focus/reconnect
setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;