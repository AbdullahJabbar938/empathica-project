// Debug helper for authentication
export const debugAuth = {
  log: (message, data) => {
    console.log(`🔍 [Auth Debug] ${message}:`, data);
  },
  
  checkLocalStorage: () => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    console.log('🔍 LocalStorage check:');
    console.log('  Token:', token ? '✓ Present' : '✗ Missing');
    console.log('  User:', user ? JSON.parse(user) : '✗ Missing');
  },
  
  simulateLogin: () => {
    const demoData = {
      token: 'demo_debug_token_' + Date.now(),
      user: {
        _id: 'debug_user',
        name: 'Debug User',
        email: 'debug@student.edu',
        role: 'student'
      }
    };
    
    localStorage.setItem('token', demoData.token);
    localStorage.setItem('user', JSON.stringify(demoData.user));
    
    console.log('🔍 Simulated login complete');
    return demoData;
  }
};