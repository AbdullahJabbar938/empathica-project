#!/bin/bash
# deploy/deploy.sh

set -e

echo "🚀 Empathica Deployment Script"
echo "=============================="

# Load environment variables
if [ -f .env ]; then
    export $(grep -v '^#' .env | xargs)
else
    echo "❌ .env file not found"
    exit 1
fi

# Configuration
APP_NAME="empathica"
REGISTRY="ghcr.io"
TAG="${1:-latest}"
ENVIRONMENT="${2:-production}"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Functions
log_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

log_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

log_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check prerequisites
check_prerequisites() {
    echo "🔍 Checking prerequisites..."
    
    # Check Docker
    if ! command -v docker &> /dev/null; then
        log_error "Docker is not installed"
        exit 1
    fi
    log_success "Docker installed"
    
    # Check Docker Compose
    if ! command -v docker-compose &> /dev/null; then
        log_error "Docker Compose is not installed"
        exit 1
    fi
    log_success "Docker Compose installed"
    
    # Check Docker login
    if ! docker info &> /dev/null; then
        log_error "Docker daemon is not running or permissions denied"
        exit 1
    fi
    log_success "Docker daemon running"
    
    # Check jq for JSON parsing
    if ! command -v jq &> /dev/null; then
        log_warning "jq not installed, some features may be limited"
    else
        log_success "jq installed"
    fi
    
    # Check curl
    if ! command -v curl &> /dev/null; then
        log_warning "curl not installed, HTTP checks disabled"
    else
        log_success "curl installed"
    fi
}

# Build and push Docker images
build_images() {
    echo "🏗️  Building Docker images..."
    
    # Build AI Service
    echo "Building AI Service image..."
    docker build \
        --target ai-builder \
        -t $REGISTRY/$APP_NAME/ai-service:$TAG \
        -f Dockerfile .
    
    # Build Backend
    echo "Building Backend image..."
    docker build \
        --target backend-builder \
        -t $REGISTRY/$APP_NAME/backend:$TAG \
        -f Dockerfile .
    
    # Build Frontend
    echo "Building Frontend image..."
    docker build \
        --target frontend-builder \
        -t $REGISTRY/$APP_NAME/frontend:$TAG \
        -f Dockerfile .
    
    log_success "Images built successfully"
}

# Push images to registry
push_images() {
    echo "📤 Pushing images to registry..."
    
    # Login to registry
    if [ -z "$REGISTRY_TOKEN" ]; then
        log_error "REGISTRY_TOKEN not set"
        exit 1
    fi
    
    echo "$REGISTRY_TOKEN" | docker login $REGISTRY -u $REGISTRY_USER --password-stdin
    
    # Push images
    docker push $REGISTRY/$APP_NAME/ai-service:$TAG
    docker push $REGISTRY/$APP_NAME/backend:$TAG
    docker push $REGISTRY/$APP_NAME/frontend:$TAG
    
    log_success "Images pushed successfully"
}

# Deploy to environment
deploy() {
    echo "🚀 Deploying to $ENVIRONMENT..."
    
    # Create deployment directory
    DEPLOY_DIR="/opt/$APP_NAME/$ENVIRONMENT"
    sudo mkdir -p $DEPLOY_DIR
    sudo chown -R $USER:$USER $DEPLOY_DIR
    
    # Copy deployment files
    cp -r deploy/* $DEPLOY_DIR/
    cp docker-compose.production.yml $DEPLOY_DIR/docker-compose.yml
    
    # Create .env file for deployment
    cat > $DEPLOY_DIR/.env << EOF
# Deployment Configuration
TAG=$TAG
NODE_ENV=production

# MongoDB
MONGO_ROOT_USER=$MONGO_ROOT_USER
MONGO_ROOT_PASSWORD=$MONGO_ROOT_PASSWORD

# Redis
REDIS_PASSWORD=$REDIS_PASSWORD

# JWT
JWT_SECRET=$JWT_SECRET
JWT_EXPIRE=7d

# AI Service
AI_SERVICE_URL=http://ai-service:8000
AI_API_KEY=$AI_API_KEY

# Email
SMTP_HOST=$SMTP_HOST
SMTP_PORT=$SMTP_PORT
SMTP_USER=$SMTP_USER
SMTP_PASS=$SMTP_PASS

# CORS
CORS_ORIGINS=$CORS_ORIGINS
EOF
    
    # Navigate to deployment directory
    cd $DEPLOY_DIR
    
    # Stop existing deployment
    if [ -f docker-compose.yml ]; then
        docker-compose down --remove-orphans
        sleep 5
    fi
    
    # Pull latest images
    docker-compose pull
    
    # Start deployment
    docker-compose up -d
    
    # Wait for services to be healthy
    echo "⏳ Waiting for services to be healthy..."
    
    # Maximum wait time (2 minutes)
    MAX_WAIT=120
    elapsed=0
    
    while [ $elapsed -lt $MAX_WAIT ]; do
        if curl -f http://localhost/health > /dev/null 2>&1; then
            log_success "Services are healthy!"
            break
        fi
        
        echo "Waiting... ($elapsed/$MAX_WAIT seconds)"
        sleep 5
        elapsed=$((elapsed + 5))
    done
    
    if [ $elapsed -ge $MAX_WAIT ]; then
        log_error "Deployment failed - services not healthy after $MAX_WAIT seconds"
        docker-compose logs
        exit 1
    fi
    
    # Store current tag for rollback
    echo $TAG > $DEPLOY_DIR/current_tag.txt
    
    log_success "Deployment successful!"
}

# Run database migrations
run_migrations() {
    echo "🗃️  Running database migrations..."
    
    # Connect to backend container and run migrations
    CONTAINER_ID=$(docker ps -q --filter "name=empathica-backend")
    
    if [ -z "$CONTAINER_ID" ]; then
        log_error "Backend container not found"
        exit 1
    fi
    
    docker exec $CONTAINER_ID node scripts/migrate.js
    
    log_success "Migrations completed"
}

# Perform backup
perform_backup() {
    echo "💾 Performing backup..."
    
    TIMESTAMP=$(date +%Y%m%d_%H%M%S)
    BACKUP_DIR="/backups/$APP_NAME/$TIMESTAMP"
    sudo mkdir -p $BACKUP_DIR
    
    # Backup MongoDB
    echo "Backing up MongoDB..."
    docker-compose exec mongodb mongodump \
        --username $MONGO_ROOT_USER \
        --password $MONGO_ROOT_PASSWORD \
        --authenticationDatabase admin \
        --archive=$BACKUP_DIR/mongodb.archive 2>/dev/null
    
    # Backup Redis
    echo "Backing up Redis..."
    docker-compose exec redis redis-cli --rdb $BACKUP_DIR/redis.rdb 2>/dev/null || true
    
    # Backup uploads
    echo "Backing up uploads..."
    sudo cp -r /opt/$APP_NAME/$ENVIRONMENT/uploads $BACKUP_DIR/ 2>/dev/null || true
    
    # Backup logs
    echo "Backing up logs..."
    sudo cp -r /opt/$APP_NAME/$ENVIRONMENT/logs $BACKUP_DIR/ 2>/dev/null || true
    
    # Backup configuration
    echo "Backing up configuration..."
    sudo cp /opt/$APP_NAME/$ENVIRONMENT/.env $BACKUP_DIR/
    sudo cp /opt/$APP_NAME/$ENVIRONMENT/docker-compose.yml $BACKUP_DIR/
    
    # Compress backup
    echo "Compressing backup..."
    tar -czf $BACKUP_DIR.tar.gz -C $BACKUP_DIR .
    
    # Cleanup old backups (keep last 7 days)
    echo "Cleaning up old backups..."
    find /backups/$APP_NAME -name "*.tar.gz" -mtime +7 -delete
    
    log_success "Backup completed: $BACKUP_DIR.tar.gz"
}

# Monitor deployment
monitor_deployment() {
    echo "📊 Monitoring deployment..."
    
    # Check container status
    echo "Container Status:"
    docker-compose ps
    
    # Check logs
    echo -e "\nRecent Logs:"
    docker-compose logs --tail=20
    
    # Check resource usage
    echo -e "\nResource Usage:"
    docker stats --no-stream | head -10
    
    # Check application health
    echo -e "\nHealth Checks:"
    if command -v curl &> /dev/null; then
        curl -s http://localhost/health | jq . || echo "Health check failed"
    else
        echo "curl not available, skipping health check"
    fi
    
    log_success "Monitoring complete"
}

# Rollback deployment
rollback() {
    echo "↩️  Rolling back deployment..."
    
    DEPLOY_DIR="/opt/$APP_NAME/$ENVIRONMENT"
    
    if [ ! -d "$DEPLOY_DIR" ]; then
        log_error "Deployment directory not found: $DEPLOY_DIR"
        exit 1
    fi
    
    cd $DEPLOY_DIR
    
    # Get previous tag
    PREVIOUS_TAG=$(cat previous_tag.txt 2>/dev/null || echo "")
    
    if [ -z "$PREVIOUS_TAG" ]; then
        log_error "No previous tag found for rollback"
        exit 1
    fi
    
    log_warning "Rolling back to tag: $PREVIOUS_TAG"
    
    # Stop current deployment
    docker-compose down --remove-orphans
    sleep 5
    
    # Update .env with previous tag
    sed -i "s/TAG=.*/TAG=$PREVIOUS_TAG/" .env
    
    # Pull previous images
    docker-compose pull
    
    # Start previous deployment
    docker-compose up -d
    
    # Wait for rollback
    echo "⏳ Waiting for rollback to complete..."
    sleep 30
    
    if curl -f http://localhost/health > /dev/null 2>&1; then
        log_success "Rollback successful to $PREVIOUS_TAG"
    else
        log_error "Rollback failed"
        docker-compose logs
        exit 1
    fi
}

# Scale services
scale_services() {
    echo "📈 Scaling services..."
    
    SERVICE=$1
    REPLICAS=$2
    
    if [ -z "$SERVICE" ] || [ -z "$REPLICAS" ]; then
        log_error "Usage: scale_services <service> <replicas>"
        exit 1
    fi
    
    docker-compose up -d --scale $SERVICE=$REPLICAS
    
    log_success "Scaled $SERVICE to $REPLICAS replicas"
}

# Update SSL certificates
update_ssl() {
    echo "🔐 Updating SSL certificates..."
    
    # Stop nginx
    docker-compose stop frontend
    
    # Update certificates
    sudo cp /etc/letsencrypt/live/empathica.app/fullchain.pem deploy/nginx/ssl/certificate.crt
    sudo cp /etc/letsencrypt/live/empathica.app/privkey.pem deploy/nginx/ssl/private.key
    
    # Restart nginx
    docker-compose start frontend
    
    log_success "SSL certificates updated"
}

# Cleanup unused resources
cleanup() {
    echo "🧹 Cleaning up unused resources..."
    
    # Remove unused Docker images
    docker image prune -a -f
    
    # Remove stopped containers
    docker container prune -f
    
    # Remove unused volumes
    docker volume prune -f
    
    # Remove unused networks
    docker network prune -f
    
    log_success "Cleanup completed"
}

# Show deployment info
show_info() {
    echo "📋 Deployment Information:"
    echo "App Name: $APP_NAME"
    echo "Environment: $ENVIRONMENT"
    echo "Current Tag: $(cat /opt/$APP_NAME/$ENVIRONMENT/current_tag.txt 2>/dev/null || echo 'Not deployed')"
    echo "Previous Tag: $(cat /opt/$APP_NAME/$ENVIRONMENT/previous_tag.txt 2>/dev/null || echo 'None')"
    
    if command -v curl &> /dev/null; then
        echo -e "\nService Status:"
        curl -s http://localhost/health | jq '.status' || echo "Cannot reach health endpoint"
    fi
}

# Main execution
main() {
    COMMAND=${1:-deploy}
    
    case $COMMAND in
        "check")
            check_prerequisites
            ;;
        "build")
            check_prerequisites
            build_images
            ;;
        "push")
            check_prerequisites
            push_images
            ;;
        "deploy")
            check_prerequisites
            deploy
            ;;
        "migrate")
            check_prerequisites
            run_migrations
            ;;
        "backup")
            check_prerequisites
            perform_backup
            ;;
        "monitor")
            check_prerequisites
            monitor_deployment
            ;;
        "rollback")
            check_prerequisites
            rollback
            ;;
        "scale")
            check_prerequisites
            scale_services $2 $3
            ;;
        "ssl")
            check_prerequisites
            update_ssl
            ;;
        "cleanup")
            check_prerequisites
            cleanup
            ;;
        "info")
            show_info
            ;;
        "all")
            check_prerequisites
            build_images
            push_images
            perform_backup
            deploy
            run_migrations
            monitor_deployment
            ;;
        *)
            echo "Usage: $0 [command]"
            echo "Commands:"
            echo "  check        - Check prerequisites"
            echo "  build        - Build Docker images"
            echo "  push         - Push images to registry"
            echo "  deploy       - Deploy to environment"
            echo "  migrate      - Run database migrations"
            echo "  backup       - Perform backup"
            echo "  monitor      - Monitor deployment"
            echo "  rollback     - Rollback to previous version"
            echo "  scale        - Scale services (service replicas)"
            echo "  ssl          - Update SSL certificates"
            echo "  cleanup      - Cleanup unused resources"
            echo "  info         - Show deployment info"
            echo "  all          - Run full deployment pipeline"
            exit 1
            ;;
    esac
}

# Run main function
main "$@"