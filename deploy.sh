#!/bin/bash
set -e

echo "🚀 News Aggregator Deployment Script"
echo "======================================"

# Check if NEWS_API_KEY is provided
if [ -z "$NEWS_API_KEY" ]; then
    echo "❌ Error: NEWS_API_KEY environment variable is required"
    echo "Usage: NEWS_API_KEY=your_key ./deploy.sh"
    exit 1
fi

# Configuration
APP_NAME="news-aggregator"
IMAGE_NAME="$APP_NAME:latest"
CONTAINER_NAME="$APP_NAME-container"
PORT=80

echo "📦 Building Docker image..."
docker build -t $IMAGE_NAME .

echo "🛑 Stopping existing container (if any)..."
docker stop $CONTAINER_NAME 2>/dev/null || true
docker rm $CONTAINER_NAME 2>/dev/null || true

echo "🚀 Starting new container..."
docker run -d \
  --name $CONTAINER_NAME \
  -p $PORT:80 \
  -e NEWS_API_KEY=$NEWS_API_KEY \
  -e NODE_ENV=production \
  -e CACHE_TTL=180 \
  --restart unless-stopped \
  $IMAGE_NAME

echo "⏳ Waiting for container to be healthy..."
sleep 5

# Health check
echo "🏥 Checking health..."
if curl -f http://localhost:$PORT/api/health > /dev/null 2>&1; then
    echo "✅ Deployment successful!"
    echo "🌐 App is running at http://localhost:$PORT"
    echo ""
    echo "Useful commands:"
    echo "  - View logs: docker logs -f $CONTAINER_NAME"
    echo "  - Stop app: docker stop $CONTAINER_NAME"
    echo "  - Restart app: docker restart $CONTAINER_NAME"
    echo "  - Remove app: docker rm -f $CONTAINER_NAME"
else
    echo "❌ Health check failed"
    echo "Checking logs..."
    docker logs $CONTAINER_NAME
    exit 1
fi
