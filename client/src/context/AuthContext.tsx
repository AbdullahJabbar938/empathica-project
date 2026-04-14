// client/src/context/AuthContext.tsx
import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import axiosClient from '../services/axiosClient';
import toast from 'react-hot-toast';

interface User {
  _id: string;
  id?: string;
  name: string;
  email: string;
  role: string;
  avatar?: string; // ADD THIS - was missing
  streak?: number;
  reflectionCount?: number;
  createdAt?: string;
  updatedAt?: string;
  lastLogin?: string;
  bio?: string;
  preferences?: {
    bio?: string;
    notifications?: boolean;
    theme?: string;
    emailUpdates?: boolean;
    privacyLevel?: 'public' | 'private' | 'anonymous';
  };
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  register: (email: string, password: string, name: string) => Promise<{ success: boolean; error?: string }>;
  updateUser: (userData: Partial<User>) => Promise<{ success: boolean; error?: string; data?: User }>;
  isLoading: boolean;
  loadUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load user from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error('Error parsing stored user:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    setIsLoading(false);
  }, []);

  // Load user profile from API
  const loadUser = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const response = await axiosClient.get('/auth/me');
      
      if (response.data) {
        const userData = response.data.user || response.data.data || response.data;
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
      }
    } catch (error: any) {
      console.error('Load user error:', error);
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        setToken(null);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Login function
  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await axiosClient.post('/auth/login', { email, password });
      
      if (response.data) {
        const responseData = response.data;
        
        const token = responseData.token || responseData.data?.token;
        const userData = responseData.user || responseData.data?.user || responseData.data;
        
        if (token && userData) {
          setToken(token);
          setUser(userData);
          
          localStorage.setItem('token', token);
          localStorage.setItem('user', JSON.stringify(userData));
          
          toast.success('Login successful!');
          return { success: true };
        } else {
          console.error('Invalid response structure:', responseData);
          toast.error('Login failed: Invalid response from server');
          return { success: false, error: 'Invalid response from server' };
        }
      } else {
        toast.error('Login failed: No response data');
        return { success: false, error: 'No response data' };
      }
    } catch (error: any) {
      console.error('Login error:', error);
      const errorMessage = error.response?.data?.error || 
                          error.response?.data?.message || 
                          error.message || 
                          'Login failed';
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  // Register function
  const register = async (email: string, password: string, name: string) => {
    setIsLoading(true);
    try {
      const response = await axiosClient.post('/auth/register', { email, password, name });
      
      if (response.data) {
        const responseData = response.data;
        const token = responseData.token || responseData.data?.token;
        const userData = responseData.user || responseData.data?.user || responseData.data;
        
        if (token && userData) {
          setToken(token);
          setUser(userData);
          
          localStorage.setItem('token', token);
          localStorage.setItem('user', JSON.stringify(userData));
          
          toast.success('Registration successful!');
          return { success: true };
        } else {
          console.error('Invalid response structure:', responseData);
          toast.error('Registration failed: Invalid response from server');
          return { success: false, error: 'Invalid response from server' };
        }
      } else {
        toast.error('Registration failed: No response data');
        return { success: false, error: 'No response data' };
      }
    } catch (error: any) {
      console.error('Register error:', error);
      const errorMessage = error.response?.data?.error || 
                          error.response?.data?.message || 
                          error.message || 
                          'Registration failed';
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  // Update user function
  const updateUser = async (userData: Partial<User>) => {
    setIsLoading(true);
    try {
      const response = await axiosClient.put('/users/profile', userData);
      
      if (response.data) {
        const responseData = response.data;
        const updatedUserData = responseData.user || responseData.data || responseData;
        
        const updatedUser = { ...user, ...updatedUserData } as User;
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        
        toast.success('Profile updated successfully!');
        return { success: true, data: updatedUser };
      } else {
        toast.error('Update failed: No response data');
        return { success: false, error: 'No response data' };
      }
    } catch (error: any) {
      console.error('Update user error:', error);
      const errorMessage = error.response?.data?.error || 
                          error.response?.data?.message || 
                          error.message || 
                          'Update failed';
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  // Logout function
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    toast.success('Logged out successfully');
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      token, 
      login, 
      logout, 
      register, 
      updateUser,
      loadUser,
      isLoading 
    }}>
      {children}
    </AuthContext.Provider>
  );
};