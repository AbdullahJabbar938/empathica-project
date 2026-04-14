import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  Button,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  TextField,
  Alert,
  AlertTitle,
  CircularProgress,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Card,
  CardContent,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid
} from '@mui/material';
import {
  CheckCircle,
  Error as ErrorIcon,
  Warning,
  Info,
  Refresh,
  Storage,
  Memory,
  Cloud,
  Security,
  Speed,
  BugReport,
  Assessment,
  Timeline,
  SentimentSatisfied,
  SentimentDissatisfied,
  ExpandMore,
  PlayArrow,
  Stop,
  RestartAlt,
  Visibility,
  Delete,
  Save,
  Login,
  PersonAdd,
  Article,
  Dashboard,
  Code,
  Link as LinkIcon,
  CheckCircleOutline,
  RadioButtonUnchecked,
  Circle,
  Help,
  CloudOff,
  Warning as WarningIcon
} from '@mui/icons-material';
import axios, { AxiosError } from 'axios';
import { useNavigate } from 'react-router-dom';

// ============================================
// API Service Setup
// ============================================
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token') || localStorage.getItem('test_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ============================================
// Types
// ============================================
interface TestResult {
  status: 'passed' | 'failed' | 'warning' | 'skipped';
  message: string;
  latency?: string;
  data?: any;
  error?: any;
  emotion?: string;
  confidence?: number;
  user?: any;
  token?: string;
  existing?: boolean;
  id?: string;
  source?: string;
  count?: number;
  reflections?: any[];
  stats?: any;
  sample?: any;
  demoMode?: boolean;
  skipped?: boolean;
}

interface ApiErrorResponse {
  error?: string;
  message?: string;
  statusCode?: number;
}

// Mock user for demo mode
interface AuthResponse {
  token: string;
  data?: {
    user?: any;
  };
}

// ============================================
// Service Functions
// ============================================

const authService = {
  register: async (data: { name: string; email: string; password: string }) => {
    try {
      const response = await api.post('/auth/register', data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  login: async (data: { email: string; password: string }): Promise<AuthResponse> => {
    try {
      const response = await api.post('/auth/login', data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  logout: async () => {
    try {
      const response = await api.post('/auth/logout');
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  getCurrentUser: async () => {
    try {
      const response = await api.get('/auth/me');
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

const reflectionService = {
  create: async (data: { text: string; tags?: string[] }) => {
    try {
      const response = await api.post('/reflections', data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  getAll: async () => {
    try {
      const response = await api.get('/reflections');
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  getById: async (id: string) => {
    try {
      const response = await api.get(`/reflections/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  update: async (id: string, data: any) => {
    try {
      const response = await api.put(`/reflections/${id}`, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  delete: async (id: string) => {
    try {
      const response = await api.delete(`/reflections/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  getStats: async () => {
    try {
      const response = await api.get('/reflections/stats');
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  analyzeFallback: async (text: string) => {
    try {
      const response = await api.post('/reflections/analyze-fallback', { text });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

const insightService = {
  getInsights: async () => {
    try {
      const response = await api.get('/insights');
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  getById: async (id: string) => {
    try {
      const response = await api.get(`/insights/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  markAsRead: async (id: string) => {
    try {
      const response = await api.patch(`/insights/${id}/read`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

// ============================================
// COMPLETE SYSTEM TEST COMPONENT
// ============================================

const SystemTest: React.FC = () => {
  const navigate = useNavigate();
  
  // ============ TEST STATE ============
  const [activeStep, setActiveStep] = useState(0);
  const [testResults, setTestResults] = useState<Record<string, TestResult>>({});
  const [isRunning, setIsRunning] = useState(false);
  const [testLog, setTestLog] = useState<string[]>([]);
  const [selectedView, setSelectedView] = useState<'all' | 'passed' | 'failed' | 'warnings'>('all');
  const [showDetails, setShowDetails] = useState<string | null>(null);
  const [demoModeDetected, setDemoModeDetected] = useState(false);
  const [testData, setTestData] = useState({
    email: `test-${Date.now()}@test.com`,
    password: 'Test123!',
    name: 'Test User',
    reflection: 'I am feeling stressed about my exam tomorrow. I haven\'t studied enough and I\'m worried.',
    reflection2: 'Today was a good day! I finally finished my project and my professor liked it.'
  });

  // ============ HELPER FUNCTION TO HANDLE ERRORS ============
  const getErrorMessage = (error: unknown): string => {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      return axiosError.response?.data?.error || 
             axiosError.response?.data?.message || 
             axiosError.message || 
             'Unknown API error';
    }
    if (error instanceof Error) {
      return error.message;
    }
    return String(error);
  };

// Clear any existing tokens that might be invalid
  const clearInvalidTokens = () => {
  // Clear any existing tokens that might be invalid
  localStorage.removeItem('token');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('test_token');
  localStorage.removeItem('user');
  console.log('🧹 Cleared existing tokens from localStorage');
  };

  // ============ CHECK FOR DEMO MODE ============
  const checkDemoMode = async (): Promise<boolean> => {
    try {
      const response = await api.get('/health', { timeout: 3000 });
      const isDemo = response.data.database === 'disconnected';
      setDemoModeDetected(isDemo);
      return isDemo;
    } catch (error) {
      return false;
    }
  };

  // ============ TEST DEFINITIONS ============
  const tests = [
    {
      id: 'backend-connection',
      label: 'Backend Connection',
      description: 'Verify API server is reachable',
      icon: <Cloud />,
      critical: true,
      run: async (): Promise<TestResult> => {
        log('🔍 Testing backend connection...');
        try {
          const start = Date.now();
          const response = await api.get('/health', { timeout: 5000 });
          const latency = Date.now() - start;
          
          if (response.status === 200) {
            // Check if we're in demo mode
            const isDemoMode = response.data.database === 'disconnected';
            
            if (isDemoMode) {
              log(`⚠️ Backend connected but running in DEMO MODE (no database)`);
              log(`   Database: ${response.data.database}`);
              log(`   Message: ${response.data.message}`);
              
              setDemoModeDetected(true);
              
              return {
                status: 'warning',
                message: 'Demo mode - no database connection',
                latency: `${latency}ms`,
                data: response.data,
                demoMode: true
              };
            }
            
            log(`✅ Backend connected! (${latency}ms)`);
            setDemoModeDetected(false);
            
            return {
              status: 'passed',
              message: `Server running on port 5000`,
              latency: `${latency}ms`,
              data: response.data
            };
          }
          throw new Error(`Status ${response.status}`);
        } catch (error) {
          const errorMessage = getErrorMessage(error);
          log(`❌ Backend connection failed: ${errorMessage}`);
          return {
            status: 'failed',
            message: errorMessage,
            error: error
          };
        }
      }
    },
    {
      id: 'mongodb-connection',
      label: 'Database Connection',
      description: 'Verify MongoDB is connected',
      icon: <Storage />,
      critical: true,
      run: async (): Promise<TestResult> => {
        log('🔍 Testing database connection...');
        
        // If we already detected demo mode, skip this test
        if (demoModeDetected) {
          log('⚠️ Demo mode detected - database test will be skipped');
          return {
            status: 'skipped',
            message: 'Skipped - running in demo mode',
            demoMode: true
          };
        }
        
        try {
          // Use a lightweight query to test DB
          const response = await api.get('/health/db');
          log('✅ Database connected!');
          return {
            status: 'passed',
            message: 'MongoDB is operational',
            data: response.data
          };
        } catch (error) {
          const errorMessage = getErrorMessage(error);
          log(`❌ Database connection failed: ${errorMessage}`);
          
          // Check if this is a demo mode error
          if (errorMessage.includes('ECONNREFUSED') || errorMessage.includes('demo')) {
            setDemoModeDetected(true);
            return {
              status: 'warning',
              message: 'Database not connected - running in demo mode',
              demoMode: true
            };
          }
          
          return {
            status: 'failed',
            message: errorMessage
          };
        }
      }
    },
    {
      id: 'ai-service',
      label: 'AI Service',
      description: 'Verify emotion analysis service',
      icon: <SentimentSatisfied />,
      critical: false,
      run: async (): Promise<TestResult> => {
        log('🔍 Testing AI service connection...');
        
        // In demo mode, we know AI service might not be available
        if (demoModeDetected) {
          log('⚠️ Demo mode detected - checking fallback analysis...');
          
          try {
            // Test keyword fallback (this should work in demo mode)
            const fallback = await reflectionService.analyzeFallback("I'm feeling happy today!");
            
            if (fallback.emotion) {
              log(`✅ Fallback analysis working: ${fallback.emotion}`);
              return {
                status: 'warning',
                message: 'Using keyword fallback (AI service not available in demo mode)',
                emotion: fallback.emotion,
                demoMode: true
              };
            }
          } catch (fallbackError) {
            // Fallback also failed
          }
        }
        
        try {
          const response = await api.post('/ai/health', {}, {
            headers: { 'Authorization': `Bearer ${process.env.REACT_APP_AI_API_KEY}` }
          });
          log('✅ AI service connected!');
          
          // Test actual analysis
          log('🔍 Testing emotion analysis...');
          const analysis = await api.post('/ai/analyze', {
            text: "I'm feeling happy today!"
          });
          
          log(`✅ Emotion analysis working: ${analysis.data.emotion} (${analysis.data.confidence})`);
          return {
            status: 'passed',
            message: 'AI service operational',
            emotion: analysis.data.emotion,
            confidence: analysis.data.confidence
          };
        } catch (error) {
          // Check for fallback mode
          log(`⚠️ AI service failed, checking fallback...`);
          
          try {
            // Test keyword fallback
            const fallback = await reflectionService.analyzeFallback("I'm feeling happy today!");
            
            if (fallback.emotion) {
              log(`✅ Fallback analysis working: ${fallback.emotion}`);
              return {
                status: 'warning',
                message: 'Using keyword fallback (AI service down)',
                emotion: fallback.emotion,
                source: 'fallback'
              };
            }
          } catch (fallbackError) {
            // Fallback also failed
          }
          
          const errorMessage = getErrorMessage(error);
          return {
            status: 'failed',
            message: errorMessage
          };
        }
      }
    },
    {
      id: 'user-registration',
      label: 'User Registration',
      description: 'Test account creation',
      icon: <PersonAdd />,
      critical: true,
      run: async (): Promise<TestResult> => {
        log('🔍 Testing user registration...');
        
        if (demoModeDetected) {
          log('⚠️ Demo mode detected - registration may not work as expected');
        }
        
        try {
          const response = await authService.register({
            name: testData.name,
            email: testData.email,
            password: testData.password
          });
          
          log(`✅ User registered: ${testData.email}`);
          return {
            status: 'passed',
            message: 'Registration successful',
            user: response.data?.user,
            token: response.token ? '✓ Token received' : '✗ No token',
            demoMode: demoModeDetected
          };
        } catch (error) {
          // Check if user already exists (409 Conflict)
          if (axios.isAxiosError(error) && error.response?.status === 409) {
            log(`ℹ️ User already exists, continuing...`);
            return {
              status: 'passed',
              message: 'User already registered',
              existing: true,
              demoMode: demoModeDetected
            };
          }
          
          const errorMessage = getErrorMessage(error);
          log(`❌ Registration failed: ${errorMessage}`);
          return {
            status: 'failed',
            message: errorMessage
          };
        }
      }
    },
    {
      id: 'user-login',
      label: 'User Authentication',
      description: 'Test login and token generation',
      icon: <Login />,
      critical: true,
      run: async (): Promise<TestResult> => {
        log('🔍 Testing user login...');
        
        // Clear any existing tokens first
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('test_token');
        
        if (demoModeDetected) {
          log('⚠️ Demo mode detected - trying demo login...');
          
          // Try demo credentials if in demo mode
          try {
            const response = await authService.login({
              email: 'demo@student.edu', // Make sure this matches your .env demo credentials
              password: 'DemoStudent123!'
            });
            
            if (response.token) {
              localStorage.setItem('test_token', response.token);
              localStorage.setItem('token', response.token); // Also set as main token
              log(`✅ Demo login successful!`);
              return {
                status: 'passed',
                message: 'Demo login working',
                token: response.token.substring(0, 20) + '...',
                demoMode: true
              };
            }
          } catch (demoError) {
            log(`❌ Demo login failed: ${getErrorMessage(demoError)}`);
          }
        }
        
        try {
          const response = await authService.login({
            email: testData.email,
            password: testData.password
          });
          
          // Store token for subsequent tests
          localStorage.setItem('test_token', response.token);
          localStorage.setItem('token', response.token); // Also set as main token
          
          log(`✅ Login successful! Token received`);
          return {
            status: 'passed',
            message: 'Authentication working',
            token: response.token ? response.token.substring(0, 20) + '...' : undefined,
            user: response.data,
            demoMode: demoModeDetected
          };
        } catch (error) {
          const errorMessage = getErrorMessage(error);
          log(`❌ Login failed: ${errorMessage}`);
          
          // If login fails in production mode, try demo credentials as fallback
          if (!demoModeDetected && errorMessage.includes('401')) {
            log('⚠️ Trying demo credentials as fallback...');
            try {
              const demoResponse = await authService.login({
                email: 'demo@student.edu',
                password: 'DemoStudent123!'
              });
              
              if (demoResponse.token) {
                localStorage.setItem('test_token', demoResponse.token);
                localStorage.setItem('token', demoResponse.token);
                log(`✅ Demo login successful (fallback)!`);
                return {
                  status: 'warning',
                  message: 'Using demo login (production auth failed)',
                  token: demoResponse.token.substring(0, 20) + '...',
                  demoMode: true
                };
              }
            } catch (demoError) {
              // Demo login also failed
            }
          }
          
          return {
            status: 'failed',
            message: errorMessage
          };
        }
      }
    },
    {
      id: 'create-reflection',
      label: 'Create Journal Entry',
      description: 'Save reflection with emotion analysis',
      icon: <Article />,
      critical: true,
      run: async (): Promise<TestResult> => {
        log('🔍 Creating test journal entry...');
        
        if (demoModeDetected) {
          log('⚠️ Demo mode detected - reflection will be saved in memory only');
        }
        
        try {
          const response = await reflectionService.create({
            text: testData.reflection,
            tags: ['test', 'exam', 'stress']
          });
          
          const reflection = response.data;
          log(`✅ Reflection saved! ID: ${reflection._id}`);
          log(`   Emotion detected: ${reflection.emotionLabel} (${reflection.emotionScore})`);
          
          // Store ID for later tests
          localStorage.setItem('test_reflection_id', reflection._id);
          
          return {
            status: 'passed',
            message: 'Journal entry created',
            id: reflection._id,
            emotion: reflection.emotionLabel,
            confidence: reflection.emotionScore,
            source: reflection.analysisVersion,
            demoMode: demoModeDetected
          };
        } catch (error) {
          const errorMessage = getErrorMessage(error);
          log(`❌ Failed to create reflection: ${errorMessage}`);
          return {
            status: 'failed',
            message: errorMessage
          };
        }
      }
    },
    {
      id: 'retrieve-reflections',
      label: 'Retrieve Journal Entries',
      description: 'Fetch user reflections',
      icon: <Visibility />,
      critical: true,
      run: async (): Promise<TestResult> => {
        log('🔍 Retrieving journal entries...');
        
        try {
          const response = await reflectionService.getAll();
          const reflections = response.data;
          
          log(`✅ Retrieved ${reflections.length} reflections`);
          
          if (reflections.length > 0) {
            const latest = reflections[0];
            log(`   Latest: ${latest.emotionLabel} - ${latest.text.substring(0, 50)}...`);
          }
          
          return {
            status: 'passed',
            message: 'Data retrieval working',
            count: reflections.length,
            reflections: reflections.slice(0, 3), // First 3 entries
            demoMode: demoModeDetected
          };
        } catch (error) {
          const errorMessage = getErrorMessage(error);
          log(`❌ Failed to retrieve reflections: ${errorMessage}`);
          return {
            status: 'failed',
            message: errorMessage
          };
        }
      }
    },
    {
      id: 'dashboard-stats',
      label: 'Dashboard Statistics',
      description: 'Test analytics endpoints',
      icon: <Assessment />,
      run: async (): Promise<TestResult> => {
        log('🔍 Testing dashboard statistics...');
        
        try {
          const response = await reflectionService.getStats();
          const stats = response.data;
          
          log(`✅ Statistics retrieved:`);
          log(`   Total entries: ${stats.totalReflections}`);
          log(`   Current streak: ${stats.streak} days`);
          
          if (stats.emotionDistribution) {
            log(`   Emotions: ${Object.keys(stats.emotionDistribution).length} types`);
          }
          
          return {
            status: 'passed',
            message: 'Analytics working',
            stats: stats,
            demoMode: demoModeDetected
          };
        } catch (error) {
          const errorMessage = getErrorMessage(error);
          log(`❌ Failed to get stats: ${errorMessage}`);
          return {
            status: 'failed',
            message: errorMessage
          };
        }
      }
    },
    {
      id: 'ai-insights',
      label: 'AI Insights Generation',
      description: 'Test insight generation',
      icon: <Timeline />,
      run: async (): Promise<TestResult> => {
        log('🔍 Testing insight generation...');
        
        if (demoModeDetected) {
          log('⚠️ Demo mode detected - insights may be mock data');
        }
        
        try {
          const response = await insightService.getInsights();
          
          if (response.data && response.data.length > 0) {
            log(`✅ ${response.data.length} insights generated`);
            return {
              status: 'passed',
              message: 'Insights working',
              count: response.data.length,
              sample: response.data[0],
              demoMode: demoModeDetected
            };
          } else {
            log(`⚠️ No insights yet - need more data`);
            return {
              status: 'warning',
              message: 'No insights available (requires more reflections)',
              demoMode: demoModeDetected
            };
          }
        } catch (error) {
          const errorMessage = getErrorMessage(error);
          log(`❌ Failed to get insights: ${errorMessage}`);
          return {
            status: 'failed',
            message: errorMessage
          };
        }
      }
    },
    {
      id: 'delete-reflection',
      label: 'Delete Test Data',
      description: 'Clean up test entries',
      icon: <Delete />,
      run: async (): Promise<TestResult> => {
        log('🔍 Cleaning up test data...');
        
        if (demoModeDetected) {
          log('⚠️ Demo mode detected - data may persist only in memory');
        }
        
        try {
          const reflectionId = localStorage.getItem('test_reflection_id');
          if (reflectionId) {
            await reflectionService.delete(reflectionId);
            log(`✅ Test reflection deleted`);
          }
          
          return {
            status: 'passed',
            message: 'Cleanup complete',
            demoMode: demoModeDetected
          };
        } catch (error) {
          const errorMessage = getErrorMessage(error);
          log(`⚠️ Cleanup failed: ${errorMessage}`);
          return {
            status: 'warning',
            message: 'Failed to delete test data',
            demoMode: demoModeDetected
          };
        }
      }
    }
  ];

  // ============ TEST EXECUTION ============
  const runAllTests = async () => {
    setIsRunning(true);
    setTestResults({});
    setTestLog([]);
    setActiveStep(0);
    setDemoModeDetected(false);
    
    // Clear any invalid tokens first
    clearInvalidTokens();
    
    log('🚀 STARTING COMPLETE SYSTEM TEST');
    log('================================');
    log(`📅 ${new Date().toLocaleString()}`);
    log('================================\n');
    
    // Check demo mode first
    await checkDemoMode();
    
    for (let i = 0; i < tests.length; i++) {
      const test = tests[i];
      setActiveStep(i);
      
      log(`\n📋 TEST ${i + 1}/${tests.length}: ${test.label}`);
      log('────────────────────');
      
      try {
        const result = await test.run();
        setTestResults(prev => ({ ...prev, [test.id]: result }));
        
        if (result.status === 'passed') {
          log(`✅ PASSED: ${result.message}`);
        } else if (result.status === 'warning') {
          log(`⚠️ WARNING: ${result.message}`);
        } else if (result.status === 'skipped') {
          log(`⏭️ SKIPPED: ${result.message}`);
        } else {
          log(`❌ FAILED: ${result.message}`);
          
          // Stop on critical failures (but not for demo mode warnings)
          if (test.critical && !demoModeDetected) {
            log('\n🛑 CRITICAL TEST FAILED - Stopping further tests');
            log('   Fix this issue before continuing');
            break;
          }
        }
      } catch (error) {
        const errorMessage = getErrorMessage(error);
        log(`❌ ERROR: ${errorMessage}`);
        setTestResults(prev => ({ 
          ...prev, 
          [test.id]: { status: 'failed', message: errorMessage } 
        }));
        
        if (test.critical && !demoModeDetected) break;
      }
      
      // Small delay between tests
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    log('\n================================');
    log('🏁 TEST SUITE COMPLETE');
    log('================================');
    
    // Generate summary
    const results = Object.values(testResults);
    const passed = results.filter(r => r?.status === 'passed').length;
    const warnings = results.filter(r => r?.status === 'warning').length;
    const failed = results.filter(r => r?.status === 'failed').length;
    const skipped = results.filter(r => r?.status === 'skipped').length;
    
    log(`\n📊 SUMMARY:`);
    log(`   ✅ Passed: ${passed}`);
    log(`   ⚠️ Warnings: ${warnings}`);
    log(`   ⏭️ Skipped: ${skipped}`);
    log(`   ❌ Failed: ${failed}`);
    log(`   Total: ${results.length}`);
    
    if (demoModeDetected) {
      log(`\n🔔 NOTE: Running in DEMO MODE - database not connected`);
      log(`   To use full functionality, start MongoDB and restart backend`);
    }
    
    setIsRunning(false);
  };

  const log = (message: string) => {
    setTestLog(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${message}`]);
  };

  const clearLogs = () => {
    setTestLog([]);
    setTestResults({});
    setDemoModeDetected(false);
  };

  // ============ RENDER TEST PAGE ============
  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Demo Mode Alert */}
      {demoModeDetected && (
        <Alert 
          severity="warning" 
          sx={{ mb: 3 }}
          icon={<WarningIcon />}
          action={
            <Button color="inherit" size="small" onClick={() => window.open('https://www.mongodb.com/try/download/community', '_blank')}>
              Fix MongoDB
            </Button>
          }
        >
          <AlertTitle>Demo Mode Detected</AlertTitle>
          <Typography variant="body2">
            Backend is running in demo mode without database connection. Some features may not work as expected.
            <br />
            <strong>To fix:</strong> Start MongoDB and restart the backend server.
          </Typography>
        </Alert>
      )}

      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <BugReport color="primary" sx={{ fontSize: 40 }} />
            Complete System Test
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Verify all components are working: Backend, Database, AI Service, and Frontend
          </Typography>
        </Box>
        
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="contained"
            color="primary"
            size="large"
            startIcon={isRunning ? <CircularProgress size={20} color="inherit" /> : <PlayArrow />}
            onClick={runAllTests}
            disabled={isRunning}
          >
            {isRunning ? 'Running Tests...' : 'Run All Tests'}
          </Button>
          <Button
            variant="outlined"
            startIcon={<RestartAlt />}
            onClick={clearLogs}
            disabled={isRunning}
          >
            Clear
          </Button>
        </Box>
      </Box>

      {/* Quick Status Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    Backend Status
                  </Typography>
                  <Typography variant="h5">
                    {testResults['backend-connection']?.status === 'passed' ? (
                      <Chip label="Connected" color="success" size="small" />
                    ) : testResults['backend-connection']?.status === 'warning' ? (
                      <Chip label="Demo Mode" color="warning" size="small" />
                    ) : (
                      <Chip label="Unknown" color="default" size="small" />
                    )}
                  </Typography>
                </Box>
                {testResults['backend-connection']?.status === 'warning' ? (
                  <CloudOff sx={{ fontSize: 40, color: '#ff9800' }} />
                ) : (
                  <Cloud sx={{ fontSize: 40, color: testResults['backend-connection']?.status === 'passed' ? '#4caf50' : '#9e9e9e' }} />
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    Database
                  </Typography>
                  <Typography variant="h5">
                    {testResults['mongodb-connection']?.status === 'passed' ? (
                      <Chip label="Connected" color="success" size="small" />
                    ) : testResults['mongodb-connection']?.status === 'warning' ? (
                      <Chip label="Demo Mode" color="warning" size="small" />
                    ) : testResults['mongodb-connection']?.status === 'skipped' ? (
                      <Chip label="Skipped" color="default" size="small" />
                    ) : (
                      <Chip label="Unknown" color="default" size="small" />
                    )}
                  </Typography>
                </Box>
                {testResults['mongodb-connection']?.status === 'warning' ? (
                  <Storage sx={{ fontSize: 40, color: '#ff9800' }} />
                ) : (
                  <Storage sx={{ fontSize: 40, color: testResults['mongodb-connection']?.status === 'passed' ? '#4caf50' : '#9e9e9e' }} />
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    AI Service
                  </Typography>
                  <Typography variant="h5">
                    {testResults['ai-service']?.status === 'passed' ? (
                      <Chip label="Online" color="success" size="small" />
                    ) : testResults['ai-service']?.status === 'warning' ? (
                      <Chip label="Fallback" color="warning" size="small" />
                    ) : (
                      <Chip label="Unknown" color="default" size="small" />
                    )}
                  </Typography>
                </Box>
                <SentimentSatisfied sx={{ fontSize: 40, color: testResults['ai-service']?.status === 'passed' ? '#4caf50' : testResults['ai-service']?.status === 'warning' ? '#ff9800' : '#9e9e9e' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    Authentication
                  </Typography>
                  <Typography variant="h5">
                    {testResults['user-login']?.status === 'passed' ? (
                      <Chip label="Working" color="success" size="small" />
                    ) : (
                      <Chip label="Not Tested" color="default" size="small" />
                    )}
                  </Typography>
                </Box>
                <Security sx={{ fontSize: 40, color: testResults['user-login']?.status === 'passed' ? '#4caf50' : '#9e9e9e' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Left Column - Test Controls & Input */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <PlayArrow color="primary" />
              Test Configuration
            </Typography>
            
            <TextField
              fullWidth
              label="Test Email"
              value={testData.email}
              onChange={(e) => setTestData({ ...testData, email: e.target.value })}
              margin="normal"
              size="small"
              helperText="Unique email for test registration"
              disabled={demoModeDetected}
            />
            
            <TextField
              fullWidth
              label="Test Password"
              value={testData.password}
              onChange={(e) => setTestData({ ...testData, password: e.target.value })}
              margin="normal"
              size="small"
              type="password"
              disabled={demoModeDetected}
            />
            
            <TextField
              fullWidth
              label="Test Journal Entry"
              value={testData.reflection}
              onChange={(e) => setTestData({ ...testData, reflection: e.target.value })}
              margin="normal"
              size="small"
              multiline
              rows={3}
            />
            
            {demoModeDetected && (
              <Alert severity="info" sx={{ mt: 2 }} icon={<Info />}>
                Running in demo mode. Tests will use mock data where needed.
              </Alert>
            )}
            
            <Divider sx={{ my: 2 }} />
            
            <Typography variant="subtitle2" gutterBottom>
              Test Progress
            </Typography>
            <Stepper activeStep={activeStep} orientation="vertical" sx={{ mt: 2 }}>
              {tests.map((test, index) => {
                const result = testResults[test.id];
                let status: 'waiting' | 'running' | 'completed' | 'error' | 'warning' = 'waiting';
                
                if (index < activeStep) status = 'completed';
                else if (index === activeStep && isRunning) status = 'running';
                else if (index === activeStep && !isRunning) status = 'waiting';
                
                if (result?.status === 'failed') status = 'error';
                if (result?.status === 'warning') status = 'warning';
                
                return (
                  <Step key={test.id} active={status === 'running'} completed={status === 'completed'}>
                    <StepLabel
                      StepIconComponent={() => {
                        if (status === 'completed') return <CheckCircle color="success" fontSize="small" />;
                        if (status === 'running') return <CircularProgress size={20} />;
                        if (status === 'error') return <ErrorIcon color="error" fontSize="small" />;
                        if (status === 'warning') return <Warning color="warning" fontSize="small" />;
                        return <RadioButtonUnchecked color="disabled" fontSize="small" />;
                      }}
                      optional={
                        result && (
                          <Typography variant="caption" color={
                            result.status === 'passed' ? 'success.main' :
                            result.status === 'warning' ? 'warning.main' :
                            result.status === 'skipped' ? 'text.secondary' :
                            'error.main'
                          }>
                            {result.message}
                          </Typography>
                        )
                      }
                    >
                      {test.label}
                    </StepLabel>
                  </Step>
                );
              })}
            </Stepper>
          </Paper>
        </Grid>

        {/* Right Column - Test Results & Logs */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 2 }}>
              <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Assessment />
                Test Results
              </Typography>
              
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  size="small"
                  variant={selectedView === 'all' ? 'contained' : 'outlined'}
                  onClick={() => setSelectedView('all')}
                >
                  All
                </Button>
                <Button
                  size="small"
                  variant={selectedView === 'passed' ? 'contained' : 'outlined'}
                  onClick={() => setSelectedView('passed')}
                  color="success"
                >
                  Passed
                </Button>
                <Button
                  size="small"
                  variant={selectedView === 'warnings' ? 'contained' : 'outlined'}
                  onClick={() => setSelectedView('warnings')}
                  color="warning"
                >
                  Warnings
                </Button>
                <Button
                  size="small"
                  variant={selectedView === 'failed' ? 'contained' : 'outlined'}
                  onClick={() => setSelectedView('failed')}
                  color="error"
                >
                  Failed
                </Button>
              </Box>
            </Box>
            
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Test</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Message</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {tests.map((test) => {
                    const result = testResults[test.id];
                    
                    // Filter based on view
                    if (selectedView === 'passed' && result?.status !== 'passed') return null;
                    if (selectedView === 'failed' && result?.status !== 'failed') return null;
                    if (selectedView === 'warnings' && result?.status !== 'warning') return null;
                    
                    return (
                      <TableRow key={test.id}>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {test.icon}
                            <Typography variant="body2">
                              {test.label}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          {!result ? (
                            <Chip label="Pending" size="small" />
                          ) : result.status === 'passed' ? (
                            <Chip label="Passed" color="success" size="small" />
                          ) : result.status === 'warning' ? (
                            <Chip label="Warning" color="warning" size="small" />
                          ) : result.status === 'skipped' ? (
                            <Chip label="Skipped" size="small" />
                          ) : (
                            <Chip label="Failed" color="error" size="small" />
                          )}
                        </TableCell>
                        <TableCell>
                          <Typography variant="caption">
                            {result?.message || 'Not tested'}
                          </Typography>
                          {result?.latency && (
                            <Typography variant="caption" display="block" color="text.secondary">
                              Latency: {result.latency}
                            </Typography>
                          )}
                          {result?.demoMode && (
                            <Chip 
                              label="Demo Mode" 
                              size="small" 
                              color="warning" 
                              variant="outlined"
                              sx={{ mt: 0.5 }}
                            />
                          )}
                        </TableCell>
                        <TableCell>
                          {result && (
                            <Tooltip title="View Details">
                              <IconButton size="small" onClick={() => setShowDetails(test.id)}>
                                <Visibility fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>

          {/* Test Log Console */}
          <Paper sx={{ p: 3, bgcolor: '#1e1e1e' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" sx={{ color: '#fff', display: 'flex', alignItems: 'center', gap: 1 }}>
                <Code />
                Test Console
              </Typography>
              <IconButton size="small" onClick={clearLogs} sx={{ color: '#fff' }}>
                <Refresh />
              </IconButton>
            </Box>
            
            <Box
              sx={{
                bgcolor: '#0a0a0a',
                borderRadius: 1,
                p: 2,
                height: 400,
                overflowY: 'auto',
                fontFamily: 'monospace',
                fontSize: '0.875rem'
              }}
            >
              {testLog.length === 0 ? (
                <Typography sx={{ color: '#666', textAlign: 'center', mt: 8 }}>
                  Click "Run All Tests" to start the diagnostic
                </Typography>
              ) : (
                testLog.map((line, index) => {
                  let color = '#00ff00'; // Default green
                  if (line.includes('❌')) color = '#ff6b6b';
                  else if (line.includes('⚠️')) color = '#ffd93d';
                  else if (line.includes('✅')) color = '#51cf66';
                  else if (line.includes('🔍')) color = '#339af0';
                  else if (line.includes('📊')) color = '#ff922b';
                  else if (line.includes('⏭️')) color = '#888888';
                  else color = '#adb5bd';
                  
                  return (
                    <Typography
                      key={index}
                      sx={{
                        color,
                        fontFamily: 'monospace',
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-all',
                        mb: 0.5
                      }}
                    >
                      {line}
                    </Typography>
                  );
                })
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Test Result Details Dialog */}
      <Dialog
        open={!!showDetails}
        onClose={() => setShowDetails(null)}
        maxWidth="md"
        fullWidth
      >
        {showDetails && testResults[showDetails] && (
          <>
            <DialogTitle>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {tests.find(t => t.id === showDetails)?.icon}
                {tests.find(t => t.id === showDetails)?.label} - Detailed Results
              </Box>
            </DialogTitle>
            <DialogContent>
              <pre style={{ 
                background: '#f5f5f5', 
                padding: 16, 
                borderRadius: 4,
                overflow: 'auto',
                fontSize: '0.875rem'
              }}>
                {JSON.stringify(testResults[showDetails], null, 2)}
              </pre>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setShowDetails(null)}>Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Container>
  );
};

export default SystemTest;