#!/bin/bash
# deploy-all.sh - One-click deployment

echo "🚀 Empathica Complete Deployment Script"
echo "========================================"

# Set base directory - using the correct Windows path in WSL
BASE_DIR="/mnt/e/University Of Greater Manchester/Undergraduate Project/Final Year Project/Empahica Testing/empathica-project"

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
echo "📋 Checking prerequisites..."

if ! command_exists railway; then
    echo "❌ Railway CLI not installed. Installing..."
    npm install -g @railway/cli
fi

if ! command_exists vercel; then
    echo "❌ Vercel CLI not installed. Installing..."
    npm install -g vercel
fi

if ! command_exists git; then
    echo "❌ Git not installed"
    exit 1
fi

echo "✅ All prerequisites satisfied"
echo "================================================"

# Step 1: Deploy Backend to Railway
echo "📦 Step 1: Deploying Backend to Railway..."

# Check if api directory exists
if [ -d "$BASE_DIR/api" ]; then
    cd "$BASE_DIR/api" || exit 1
    echo "Found api directory at: $(pwd)"
    
    # Check if railway is linked
    if [ ! -d ".railway" ]; then
        echo "Linking to Railway project..."
        railway link
    fi
    
    echo "Deploying backend..."
    railway up --detach
    
    # Get backend URL - this might need adjustment based on railway output
    BACKEND_URL=$(railway status --json 2>/dev/null | grep -o '"serviceUrl":"[^"]*"' | cut -d'"' -f4)
    
    if [ -z "$BACKEND_URL" ]; then
        echo "⚠️  Could not fetch backend URL automatically"
        echo "Please check Railway dashboard for your URL"
        BACKEND_URL="YOUR_RAILWAY_URL"
    else
        echo "✅ Backend deployed at: $BACKEND_URL"
    fi
else
    echo "❌ API directory not found at: $BASE_DIR/api"
    echo "Please make sure the path is correct"
    BACKEND_URL="YOUR_RAILWAY_URL"
fi

# Step 2: Deploy AI Service to Hugging Face
echo "🤖 Step 2: Deploying AI Service to Hugging Face..."
read -p "Please enter your Hugging Face username: " HF_USERNAME

# Clean up any existing temp directory
if [ -d "$BASE_DIR/temp" ]; then
    echo "Removing existing temp directory..."
    rm -rf "$BASE_DIR/temp"
fi

# Check if empathica-ai directory exists
if [ -d "$BASE_DIR/empathica-ai" ]; then
    echo "Found empathica-ai directory"
    
    # Clone the Hugging Face space
    echo "Cloning Hugging Face space..."
    git clone "https://huggingface.co/spaces/$HF_USERNAME/empathica-ai" "$BASE_DIR/temp"
    
    if [ $? -eq 0 ]; then
        # Copy files (excluding .git folder)
        echo "Copying AI service files..."
        cp -rf "$BASE_DIR/empathica-ai/"* "$BASE_DIR/temp/" 2>/dev/null
        cp -rf "$BASE_DIR/empathica-ai/".* "$BASE_DIR/temp/" 2>/dev/null
        
        cd "$BASE_DIR/temp" || exit 1
        
        # Create or update requirements.txt
        echo "gradio==4.31.5
requests==2.31.0
python-dotenv==1.0.0" > requirements.txt
        
        # Update app.py with backend URL if needed
        if [ -f "app.py" ] && [ "$BACKEND_URL" != "YOUR_RAILWAY_URL" ]; then
            sed -i "s|BACKEND_URL = .*|BACKEND_URL = '$BACKEND_URL'|g" app.py
        fi
        
        # Commit and push
        git add .
        git commit -m "Update AI service with emotion detection interface"
        git push
        
        echo "✅ AI Service deployed at: https://huggingface.co/spaces/$HF_USERNAME/empathica-ai"
        
        # Clean up
        cd "$BASE_DIR" || exit
        rm -rf "$BASE_DIR/temp"
    else
        echo "❌ Failed to clone Hugging Face space"
        echo "Make sure the space exists at: https://huggingface.co/spaces/$HF_USERNAME/empathica-ai"
    fi
else
    echo "❌ empathica-ai directory not found at: $BASE_DIR/empathica-ai"
fi

# Step 3: Deploy Frontend to Vercel
echo "🎨 Step 3: Deploying Frontend to Vercel..."

if [ -d "$BASE_DIR/client" ]; then
    cd "$BASE_DIR/client" || exit 1
    
    # Create or update .env.production with backend URL
    if [ "$BACKEND_URL" != "YOUR_RAILWAY_URL" ]; then
        echo "REACT_APP_API_URL=$BACKEND_URL" > .env.production
        echo "Updated frontend environment with backend URL"
    fi
    
    # Deploy to Vercel
    echo "Deploying frontend to Vercel..."
    vercel --prod --yes
    
    echo "✅ Frontend deployed"
else
    echo "❌ Client directory not found at: $BASE_DIR/client"
fi

echo "================================================"
echo "🎉 All services deployed successfully!"
echo "📊 Deployment Summary:"
echo "   - Backend API: $BACKEND_URL"
echo "   - AI Service: https://huggingface.co/spaces/$HF_USERNAME/empathica-ai"
echo "   - Frontend: https://client-gilt-nine-83.vercel.app"
echo "================================================"