import { createSelector } from '@reduxjs/toolkit';
import { RootState } from '../store';

// Select the entire auth slice
export const selectAuthState = (state: RootState) => state.auth;

// Select specific properties from auth slice
export const selectUser = createSelector(
  [selectAuthState],
  (auth) => auth.user
);

export const selectIsAuthenticated = createSelector(
  [selectAuthState],
  (auth) => auth.isAuthenticated
);

export const selectAuthToken = createSelector(
  [selectAuthState],
  (auth) => auth.token
);

export const selectAuthLoading = createSelector(
  [selectAuthState],
  (auth) => auth.loading
);

export const selectAuthError = createSelector(
  [selectAuthState],
  (auth) => auth.error
);

export const selectAuthInitialized = createSelector(
  [selectAuthState],
  (auth) => auth.initialized
);

// Derived selectors
export const selectUserName = createSelector(
  [selectUser],
  (user) => user?.name || ''
);

export const selectUserEmail = createSelector(
  [selectUser],
  (user) => user?.email || ''
);

export const selectUserRole = createSelector(
  [selectUser],
  (user) => user?.role || 'student'
);

export const selectUserPreferences = createSelector(
  [selectUser],
  (user) => user?.preferences || { notifications: true, theme: 'light' }
);

export const selectUserId = createSelector(
  [selectUser],
  (user) => user?._id || ''
);

export const selectUserCreatedAt = createSelector(
  [selectUser],
  (user) => user?.createdAt || ''
);