#!/bin/bash

echo "🚀 Setting up Empathica Development Environment..."
echo "==================================================="

# Store current directory
PROJECT_ROOT=$(pwd)

# Function to print status
print_status() {
    echo -e "✅ $1"
}

# Function to print error
print_error() {
    echo -e "❌ $1"
}

# 1. Setup Client
echo "📱 Setting up Client..."
cd "$PROJECT_ROOT/client"

# Backup original package.json
if [ -f "package.json" ]; then
    cp package.json package.json.backup
    print_status "Backed up client package.json"
fi

# Create corrected client package.json
cat > package.json << 'EOF'
{
  "name": "empathica-client",
  "version": "1.0.0",
  "private": true,
  "dependencies": {
    "@emotion/react": "^11.11.1",
    "@emotion/styled": "^11.11.0",
    "@hookform/resolvers": "^3.1.1",
    "@mui/icons-material": "^5.14.0",
    "@mui/material": "^5.14.0",
    "@mui/x-date-pickers": "^6.19.0",
    "@reduxjs/toolkit": "^1.9.5",
    "date-fns": "^2.30.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-hook-form": "^7.45.0",
    "react-hot-toast": "^2.4.1",
    "react-redux": "^8.0.5",
    "react-router-dom": "^6.14.0",
    "react-scripts": "5.0.1",
    "react-tagcloud": "^2.3.3",
    "yup": "^1.3.0"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^5.17.0",
    "@testing-library/react": "^14.0.0",
    "@testing-library/user-event": "^14.4.3",
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "jest": "^29.5.0",
    "jest-environment-jsdom": "^29.5.0",
    "source-map-explorer": "^2.5.3",
    "web-vitals": "^3.3.0"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject",
    "test:simple": "jest --testPathPattern=\"App|authSlice\"",
    "test:coverage": "jest --coverage",
    "analyze": "source-map-explorer 'build/static/js/*.js'"
  },
  "eslintConfig": {
    "extends": [
      "react-app",
      "react-app/jest"
    ]
  },
  "browserslist": {
    "production": [
      ">0.2%",
      "not dead",
      "not op_mini all"
    ],
    "development": [
      "last 1 chrome version",
      "last 1 firefox version",
      "last 1 safari version"
    ]
  },
  "jest": {
    "testEnvironment": "jsdom",
    "setupFilesAfterEnv": ["<rootDir>/src/setupTests.js"],
    "moduleNameMapper": {
      "\\.(css|less|scss|sass)$": "identity-obj-proxy"
    }
  }
}
EOF
print_status "Created corrected client package.json"

# Clean up and install
rm -rf node_modules package-lock.json
print_status "Cleaned old dependencies"

npm install
if [ $? -eq 0 ]; then
    print_status "Client dependencies installed successfully"
else
    print_error "Failed to install client dependencies"
    exit 1
fi

# 2. Setup API
echo "🔧 Setting up API..."
cd "$PROJECT_ROOT/api"

# Backup original package.json
if [ -f "package.json" ]; then
    cp package.json package.json.backup
    print_status "Backed up API package.json"
fi

# Create corrected API package.json
cat > package.json << 'EOF'
{
  "name": "empathica-api",
  "version": "1.0.0",
  "description": "Backend API for Empathica",
  "main": "src/server.js",
  "scripts": {
    "start": "node src/server.js",
    "dev": "nodemon src/server.js",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage"
  },
  "keywords": ["mental-health", "nodejs", "express", "mongodb"],
  "author": "Your Name",
  "license": "MIT",
  "dependencies": {
    "axios": "^1.3.0",
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "dotenv": "^16.0.0",
    "express": "^4.18.0",
    "express-validator": "^6.15.0",
    "helmet": "^7.0.0",
    "jsonwebtoken": "^9.0.0",
    "mongoose": "^7.0.0",
    "morgan": "^1.10.0"
  },
  "devDependencies": {
    "jest": "^29.5.0",
    "nodemon": "^2.0.0",
    "supertest": "^6.3.0"
  }
}
EOF
print_status "Created corrected API package.json"

# Clean up and install
rm -rf node_modules package-lock.json
print_status "Cleaned old API dependencies"

npm install
if [ $? -eq 0 ]; then
    print_status "API dependencies installed successfully"
else
    print_error "Failed to install API dependencies"
    exit 1
fi

# 3. Create essential test directories
echo "🧪 Creating test structure..."

# Client test directories
cd "$PROJECT_ROOT/client"
mkdir -p src/__tests__/unit
mkdir -p src/__tests__/integration
mkdir -p e2e/tests

# Create a simple test setup file
cat > src/setupTests.js << 'EOF'
// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';
EOF

# Create a simple test example
cat > src/__tests__/simple.test.js << 'EOF'
test('basic arithmetic', () => {
  expect(1 + 1).toBe(2);
});

test('basic component test', () => {
  // This is a placeholder for actual component tests
  expect(true).toBe(true);
});
EOF

# API test directories
cd "$PROJECT_ROOT/api"
mkdir -p src/__tests__/unit
mkdir -p src/__tests__/integration

# Create a simple API test
cat > src/__tests__/simple.test.js << 'EOF'
const request = require('supertest');

describe('Basic API Tests', () => {
  test('should return 404 for unknown route', async () => {
    // This is a placeholder test
    expect(true).toBe(true);
  });
});
EOF

# 4. Create .env.example files
echo "📝 Creating environment files..."

# Client env
cd "$PROJECT_ROOT/client"
cat > .env.example << 'EOF'
REACT_APP_API_URL=http://localhost:5000
REACT_APP_AI_SERVICE_URL=http://localhost:8000
REACT_APP_ENVIRONMENT=development
EOF

# API env
cd "$PROJECT_ROOT/api"
cat > .env.example << 'EOF'
PORT=5000
MONGODB_URI=mongodb://localhost:27017/empathica
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=7d
AI_SERVICE_URL=http://localhost:8000
NODE_ENV=development
EOF

print_status "Created .env.example files"

# 5. Summary
echo ""
echo "🎉 SETUP COMPLETE!"
echo "=================="
echo ""
echo "📁 Project Structure Created:"
echo "  ├── client/                  - React frontend"
echo "  │   ├── src/__tests__/       - Test files"
echo "  │   └── setupTests.js        - Jest setup"
echo "  ├── api/                     - Express backend"
echo "  │   └── src/__tests__/       - API tests"
echo "  └── setup-empathica.sh       - This setup script"
echo ""
echo "🚀 Quick Start Commands:"
echo "  1. Start API:      cd api && npm run dev"
echo "  2. Start Client:   cd client && npm start"
echo "  3. Run Tests:      cd client && npm test"
echo "  4. Run API Tests:  cd api && npm test"
echo ""
echo "⚠️  IMPORTANT:"
echo "  - Copy .env.example to .env in both folders"
echo "  - Update the JWT_SECRET in api/.env"
echo "  - Make sure MongoDB is running"
echo ""

print_status "Empathica setup completed successfully!"