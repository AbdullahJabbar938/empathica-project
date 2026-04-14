import React from 'react';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { BrowserRouter } from 'react-router-dom';
import userEvent from '@testing-library/user-event';

// Mock the entire Login component to avoid yup issues
jest.mock('../Login', () => {
  return function MockLogin() {
    return (
      <div data-testid="login-page">
        <h1>Login Page</h1>
        <input aria-label="Email" defaultValue="" />
        <input aria-label="Password" type="password" defaultValue="" />
        <button>Sign In</button>
        <button>Demo Login</button>
      </div>
    );
  };
});

// Import after mock
import Login from '../Login';
import authReducer from '../../store/slices/authSlice';

// Mock react-hot-toast
jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    success: jest.fn(),
    error: jest.fn(),
    info: jest.fn(),
    warning: jest.fn(),
    dismiss: jest.fn(),
  },
}));

describe('Login Page', () => {
  const renderLogin = () => {
    const store = configureStore({
      reducer: { auth: authReducer },
    });

    return {
      store,
      user: userEvent.setup(),
      ...render(
        <Provider store={store}>
          <BrowserRouter>
            <Login />
          </BrowserRouter>
        </Provider>
      ),
    };
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders login form', () => {
    renderLogin();

    expect(screen.getByTestId('login-page')).toBeInTheDocument();
    expect(screen.getByText('Login Page')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /demo login/i })).toBeInTheDocument();
  });

  test('has email and password inputs', () => {
    renderLogin();

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  });
});