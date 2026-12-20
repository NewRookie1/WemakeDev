#!/bin/bash
# SwasthCare AI Engine - Startup Script
# Starts both the FastAPI backend and the static frontend

set -e

echo "🏥 Starting SwasthCare AI Engine..."

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Configuration
BACKEND_PORT=${BACKEND_PORT:-8000}
FRONTEND_PORT=${FRONTEND_PORT:-8080}
BACKEND_HOST=${BACKEND_HOST:-0.0.0.0}
FRONTEND_HOST=${FRONTEND_HOST:-0.0.0.0}

# Check if .env exists
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠️  .env file not found. Copying from .env.example...${NC}"
    cp .env.example .env
    echo -e "${YELLOW}⚠️  Please edit .env with your configuration before running again.${NC}"
    exit 1
fi

# Load environment variables
export $(grep -v '^#' .env | xargs)

# Function to check if port is in use
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null 2>&1; then
        return 0
    else
        return 1
    fi
}

# Check if backend port is available
if check_port $BACKEND_PORT; then
    echo -e "${YELLOW}⚠️  Port $BACKEND_PORT is already in use. Backend may already be running.${NC}"
else
    echo -e "${BLUE}🚀 Starting FastAPI backend on port $BACKEND_PORT...${NC}"
    python -m uvicorn app.main:app --host $BACKEND_HOST --port $BACKEND_PORT --reload &
    BACKEND_PID=$!
    echo -e "${GREEN}✅ Backend started (PID: $BACKEND_PID)${NC}"
fi

# Wait for backend to be ready
echo -e "${BLUE}⏳ Waiting for backend to be ready...${NC}"
for i in {1..30}; do
    if curl -s http://localhost:$BACKEND_PORT/health >/dev/null 2>&1; then
        echo -e "${GREEN}✅ Backend is ready!${NC}"
        break
    fi
    sleep 1
done

# Start frontend (nginx or python http.server)
if command -v nginx &> /dev/null; then
    echo -e "${BLUE}🌐 Starting nginx frontend on port $FRONTEND_PORT...${NC}"
    # Create nginx config for frontend
    cat > /tmp/nginx-frontend.conf <<EOF
events {
    worker_connections 1024;
}
http {
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;
    
    server {
        listen $FRONTEND_PORT;
        server_name localhost;
        root /app/static-frontend;
        index index.html;
        
        location / {
            try_files \$uri \$uri/ /index.html;
        }
        
        location /api/ {
            proxy_pass http://localhost:$BACKEND_PORT;
            proxy_http_version 1.1;
            proxy_set_header Upgrade \$http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host \$host;
            proxy_cache_bypass \$http_upgrade;
        }
    }
}
EOF
    nginx -c /tmp/nginx-frontend.conf -p $(pwd)/ &
    FRONTEND_PID=$!
    echo -e "${GREEN}✅ Frontend started with nginx (PID: $FRONTEND_PID)${NC}"
else
    echo -e "${BLUE}🌐 Starting Python HTTP server for frontend on port $FRONTEND_PORT...${NC}"
    cd static-frontend
    python -m http.server $FRONTEND_PORT --bind $FRONTEND_HOST &
    FRONTEND_PID=$!
    cd ..
    echo -e "${GREEN}✅ Frontend started with Python HTTP server (PID: $FRONTEND_PID)${NC}"
fi

echo ""
echo -e "${GREEN}🎉 SwasthCare AI Engine is running!${NC}"
echo -e "${BLUE}📋 Services:${NC}"
echo -e "   • Backend API:  http://localhost:$BACKEND_PORT"
echo -e "   • Frontend UI:  http://localhost:$FRONTEND_PORT"
echo -e "   • API Docs:     http://localhost:$BACKEND_PORT/docs"
echo -e "   • Health Check: http://localhost:$BACKEND_PORT/health"
echo ""
echo -e "${YELLOW}Press Ctrl+C to stop all services${NC}"

# Trap SIGINT and SIGTERM to cleanup
cleanup() {
    echo -e "\n${YELLOW}🛑 Shutting down...${NC}"
    if [ ! -z "$BACKEND_PID" ]; then
        kill $BACKEND_PID 2>/dev/null || true
    fi
    if [ ! -z "$FRONTEND_PID" ]; then
        kill $FRONTEND_PID 2>/dev/null || true
    fi
    # Kill any child processes
    pkill -P $$ 2>/dev/null || true
    echo -e "${GREEN}✅ All services stopped${NC}"
    exit 0
}

trap cleanup SIGINT SIGTERM

# Wait for background processes
wait