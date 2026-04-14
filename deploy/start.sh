#!/bin/bash
# deploy/start.sh

set -e

echo "🚀 Starting Empathica Application..."

# Function to wait for services
wait_for_service() {
  local host=$1
  local port=$2
  local timeout=${3:-30}
  
  echo "Waiting for $host:$port..."
  
  for i in $(seq $timeout); do
    if nc -z $host $port; then
      echo "$host:$port is available!"
      return 0
    fi
    echo "Waiting for $host:$port... ($i/$timeout)"
    sleep 1
  done
  
  echo "Timeout waiting for $host:$port"
  return 1
}

# Wait for MongoDB
wait_for_service mongodb 27017

# Wait for Redis
wait_for_service redis 6379

# Start AI Service
echo "Starting AI Service..."
cd /app/ai-service
python -m uvicorn app.main:app \
  --host 0.0.0.0 \
  --port 8000 \
  --workers ${AI_SERVICE_WORKERS:-4} \
  --log-level ${AI_LOG_LEVEL:-info} &
AI_PID=$!

# Start Backend
echo "Starting Backend..."
cd /app/backend
NODE_ENV=production \
  MONGODB_URI=${MONGODB_URI} \
  REDIS_URL=${REDIS_URL} \
  JWT_SECRET=${JWT_SECRET} \
  AI_SERVICE_URL=${AI_SERVICE_URL} \
  node src/server.js &
BACKEND_PID=$!

# Function to handle shutdown
cleanup() {
  echo "🛑 Shutting down..."
  kill $AI_PID $BACKEND_PID
  wait
  echo "✅ Shutdown complete"
}

# Trap signals
trap cleanup SIGINT SIGTERM

# Monitor processes
while true; do
  if ! kill -0 $AI_PID 2>/dev/null; then
    echo "❌ AI Service died, restarting..."
    cd /app/ai-service
    python -m uvicorn app.main:app \
      --host 0.0.0.0 \
      --port 8000 \
      --workers ${AI_SERVICE_WORKERS:-4} \
      --log-level ${AI_LOG_LEVEL:-info} &
    AI_PID=$!
  fi
  
  if ! kill -0 $BACKEND_PID 2>/dev/null; then
    echo "❌ Backend died, restarting..."
    cd /app/backend
    NODE_ENV=production \
      MONGODB_URI=${MONGODB_URI} \
      REDIS_URL=${REDIS_URL} \
      JWT_SECRET=${JWT_SECRET} \
      AI_SERVICE_URL=${AI_SERVICE_URL} \
      node src/server.js &
    BACKEND_PID=$!
  fi
  
  sleep 30
done