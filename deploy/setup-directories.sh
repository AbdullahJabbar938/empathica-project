#!/bin/bash
# deploy/setup-directories.sh

echo "📁 Setting up deployment directories..."

# Create main deploy directory structure
mkdir -p deploy/{monitoring,nginx/ssl,k8s,mongodb}
mkdir -p .github/workflows
mkdir -p scripts/migrations

# Create necessary files
touch deploy/nginx/ssl/certificate.crt
touch deploy/nginx/ssl/private.key
touch deploy/mongodb/init.js
touch scripts/migrations/001-initial-schema.js

# Create .env.example
cat > .env.example << 'EOF'
# Deployment Configuration
NODE_ENV=production
PORT=5000

# MongoDB
MONGO_ROOT_USER=admin
MONGO_ROOT_PASSWORD=your_secure_password_here
MONGODB_URI=mongodb://admin:password@mongodb:27017/empathica?authSource=admin

# Redis
REDIS_PASSWORD=your_redis_password_here
REDIS_URL=redis://:password@redis:6379

# JWT
JWT_SECRET=your_jwt_secret_key_here_change_in_production
JWT_EXPIRE=7d

# AI Service
AI_SERVICE_URL=http://ai-service:8000
AI_API_KEY=your_ai_service_api_key

# Email (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_specific_password

# CORS
CORS_ORIGINS=http://localhost:3000,https://empathica.app

# Frontend
REACT_APP_API_URL=https://api.empathica.app
REACT_APP_AI_SERVICE_URL=https://ai.empathica.app

# Monitoring (optional)
GRAFANA_PASSWORD=admin123
PROMETHEUS_USER=admin
PROMETHEUS_PASSWORD=prom123

# Deployment
REGISTRY=ghcr.io
TAG=latest
APP_NAME=empathica
EOF

# Make scripts executable
chmod +x deploy/deploy.sh
chmod +x deploy/start.sh
chmod +x deploy/health-check.js

echo "✅ Deployment directories and files created!"
echo "📝 Next steps:"
echo "1. Copy .env.example to .env and update values"
echo "2. Run: chmod +x deploy/deploy.sh deploy/start.sh"
echo "3. Test with: ./deploy/deploy.sh check"
echo "4. Build with: ./deploy/deploy.sh build"