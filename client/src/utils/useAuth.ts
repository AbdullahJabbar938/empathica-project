import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { 
  loginUser as loginAction, 
  registerUser as registerAction, 
  logout as logoutAction,
  clearError,
  checkAuth
} from '../store/slices/authSlice';
import toast from 'react-hot-toast';

interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

interface RegisterData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export const useAuth = () => {
  const dispatch = useAppDispatch();
  const { user, isAuthenticated, loading, error, initialized } = useAppSelector(
    (state) => state.auth
  );

  // Check authentication on mount
  useEffect(() => {
    if (!initialized) {
      dispatch(checkAuth());
    }
  }, [dispatch, initialized]);

  // Clear errors automatically after 5 seconds
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        dispatch(clearError());
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, dispatch]);

  // Login function
  const login = async (credentials: LoginCredentials) => {
    try {
      const result = await dispatch(loginAction(credentials)).unwrap();
      toast.success('Login successful!');
      return { success: true, user: result.user };
    } catch (err: any) {
      toast.error(err || 'Login failed');
      return { success: false, error: err };
    }
  };

  // Register function
  const register = async (data: RegisterData) => {
    // Validate passwords match
    if (data.password !== data.confirmPassword) {
      toast.error('Passwords do not match');
      return { success: false, error: 'Passwords do not match' };
    }

    // Validate password strength
    if (data.password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return { success: false, error: 'Password too short' };
    }

    try {
      const result = await dispatch(registerAction({
        name: data.name,
        email: data.email,
        password: data.password
      })).unwrap();
      toast.success('Registration successful!');
      return { success: true, user: result.user };
    } catch (err: any) {
      toast.error(err || 'Registration failed');
      return { success: false, error: err };
    }
  };

  // Logout function
  const logout = () => {
    dispatch(logoutAction());
    toast.success('Logged out successfully');
  };

  // Clear error manually
  const clearAuthError = () => {
    dispatch(clearError());
  };

  return {
    // State
    user,
    isAuthenticated,
    isLoading: loading,
    error,
    initialized,
    
    // Actions
    login,
    register,
    logout,
    clearAuthError,
    
    // Convenience booleans
    isStudent: user?.role === 'student',
    isAdmin: user?.role === 'admin',
    // isCounselor: user?.role === 'counselor',  // ✅ REMOVED - not in User type
  };
};