// src/components/APITest.tsx - FIXED VERSION
import React, { useEffect, useState } from 'react';
import { apiClient } from '../services/apiClient'; // Remove 'api' import

const APITest: React.FC = () => {
  const [testResults, setTestResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const addResult = (message: string, data?: any, error?: boolean) => {
    setTestResults(prev => [...prev, {
      timestamp: new Date().toLocaleTimeString(),
      message,
      data,
      error: error || false,
    }]);
  };

  useEffect(() => {
    const testAPI = async () => {
      setLoading(true);
      setTestResults([]);
      
      try {
        addResult('Starting API tests...');
        
        // Test 1: Check base URL
        addResult('Base URL:', apiClient.defaults.baseURL);
        
        // Test 2: Health endpoint
        addResult('Testing /api/health endpoint...');
        try {
          const healthRes = await apiClient.get('/api/health');
          addResult('✅ Health endpoint OK', {
            status: healthRes.status,
            data: healthRes.data,
          });
        } catch (error: any) {
          addResult('❌ Health endpoint failed', {
            error: error.message,
            status: error.response?.status,
            url: error.config?.url,
          }, true);
        }
        
        // Test 3: Reflections stats endpoint
        addResult('Testing /api/reflections/stats endpoint...');
        try {
          const statsRes = await apiClient.get('/api/reflections/stats');
          addResult('✅ Stats endpoint OK', {
            status: statsRes.status,
            data: statsRes.data,
          });
        } catch (error: any) {
          addResult('❌ Stats endpoint failed', {
            error: error.message,
            status: error.response?.status,
            url: error.config?.url,
            data: error.response?.data,
          }, true);
        }
        
        // Test 4: Test all available endpoints
        addResult('Testing all available endpoints...');
        try {
          const endpointsRes = await apiClient.get('/api');
          addResult('✅ Endpoints list retrieved', endpointsRes.data);
        } catch (error: any) {
          addResult('⚠️ Could not get endpoints list', {
            error: error.message,
          }, false);
        }
        
        addResult('API tests completed!');
        
      } catch (error: any) {
        addResult('❌ Overall test failed', {
          error: error.message,
        }, true);
      } finally {
        setLoading(false);
      }
    };
    
    testAPI();
  }, []);

  const runTestsAgain = () => {
    setTestResults([]);
    const testAPI = async () => {
      setLoading(true);
      try {
        addResult('Running tests again...');
        
        // FIX: Use apiClient directly instead of api
        const result = await apiClient.get('/api/health');
        addResult('Connection test:', {
          success: true,
          status: result.status,
          data: result.data,
        });
        
      } catch (error: any) {
        addResult('Connection test failed:', {
          success: false,
          error: error.message,
          status: error.response?.status,
        }, true);
      } finally {
        setLoading(false);
      }
    };
    testAPI();
  };

  return (
    <div style={{ 
      padding: '20px', 
      fontFamily: 'monospace',
      backgroundColor: '#f5f5f5',
      borderRadius: '8px',
      margin: '20px'
    }}>
      <h2>API Connection Test</h2>
      
      <div style={{ 
        marginBottom: '20px',
        padding: '10px',
        backgroundColor: '#e8f4fd',
        borderRadius: '4px'
      }}>
        <strong>Base URL:</strong> {apiClient.defaults.baseURL}
        <br />
        <strong>Environment:</strong> {process.env.NODE_ENV}
        <br />
        <strong>Token exists:</strong> {localStorage.getItem('token') ? 'Yes' : 'No'}
      </div>
      
      <button 
        onClick={runTestsAgain}
        disabled={loading}
        style={{
          padding: '10px 20px',
          backgroundColor: loading ? '#ccc' : '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: loading ? 'not-allowed' : 'pointer',
          marginBottom: '20px'
        }}
      >
        {loading ? 'Testing...' : 'Run Tests Again'}
      </button>
      
      <div style={{
        backgroundColor: 'white',
        border: '1px solid #ddd',
        borderRadius: '4px',
        padding: '15px',
        maxHeight: '400px',
        overflowY: 'auto'
      }}>
        <h3>Test Results:</h3>
        {testResults.length === 0 ? (
          <div>No test results yet...</div>
        ) : (
          <div>
            {testResults.map((result, index) => (
              <div 
                key={index}
                style={{
                  padding: '8px',
                  borderBottom: '1px solid #eee',
                  backgroundColor: result.error ? '#fff5f5' : '#f8f9fa',
                  color: result.error ? '#dc3545' : '#28a745'
                }}
              >
                <div>
                  <strong>[{result.timestamp}]</strong> {result.message}
                </div>
                {result.data && (
                  <pre style={{
                    margin: '5px 0 0 20px',
                    padding: '8px',
                    backgroundColor: '#f8f9fa',
                    borderRadius: '4px',
                    fontSize: '12px',
                    overflowX: 'auto'
                  }}>
                    {JSON.stringify(result.data, null, 2)}
                  </pre>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      
      <div style={{ marginTop: '20px', fontSize: '12px', color: '#666' }}>
        <strong>Debug Info:</strong>
        <br />
        - Check browser DevTools &gt; Network tab for detailed request/response info
        <br />
        - Verify backend server is running on port 5000
        <br />
        - Check console for additional error details
      </div>
    </div>
  );
};

export default APITest;