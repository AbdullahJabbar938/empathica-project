import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import PrivateRoute from '../PrivateRoute';

// Mock the useAppSelector hook directly
jest.mock('../../../store/hooks', () => ({
  useAppSelector: jest.fn(),
  useAppDispatch: jest.fn(),
}));

import { useAppSelector } from '../../../store/hooks';

// Simple mock components
const MockDashboard = () => <div data-testid="dashboard-content">Dashboard Content</div>;
const MockLogin = () => <div data-testid="login-content">Login Page</div>;

describe('PrivateRoute Component', () => {
  const mockUseAppSelector = useAppSelector as jest.Mock;

  beforeEach(() => {
    mockUseAppSelector.mockClear();
  });

  test('shows loading spinner when not initialized', () => {
    // Mock the selector to return not initialized state
    mockUseAppSelector.mockReturnValue({
      isAuthenticated: false,
      initialized: false,
      loading: false,
    });

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route path="/dashboard" element={
            <PrivateRoute>
              <MockDashboard />
            </PrivateRoute>
          } />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
  });

  test('redirects to login when initialized but not authenticated', () => {
    // Mock the selector to return initialized but not authenticated
    mockUseAppSelector.mockReturnValue({
      isAuthenticated: false,
      initialized: true,
      loading: false,
    });

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route path="/login" element={<MockLogin />} />
          <Route path="/dashboard" element={
            <PrivateRoute>
              <MockDashboard />
            </PrivateRoute>
          } />
        </Routes>
      </MemoryRouter>
    );

    // Should redirect to login
    expect(screen.getByTestId('login-content')).toBeInTheDocument();
  });

  test('renders children when initialized and authenticated', () => {
    // Mock the selector to return authenticated state
    mockUseAppSelector.mockReturnValue({
      isAuthenticated: true,
      initialized: true,
      loading: false,
    });

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route path="/dashboard" element={
            <PrivateRoute>
              <MockDashboard />
            </PrivateRoute>
          } />
        </Routes>
      </MemoryRouter>
    );

    // Should show dashboard
    expect(screen.getByTestId('dashboard-content')).toBeInTheDocument();
  });

  test('shows loading when loading is true', () => {
    // Mock the selector to return loading state
    mockUseAppSelector.mockReturnValue({
      isAuthenticated: false,
      initialized: false,
      loading: true,
    });

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route path="/dashboard" element={
            <PrivateRoute>
              <MockDashboard />
            </PrivateRoute>
          } />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
  });
});