#!/bin/bash
# Run SuiVerse in development mode with Docker

set -e

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Configuration
MODE="${1:-dev}"  # dev or nextjs

echo -e "${GREEN}🚀 Running SuiVerse in development mode${NC}"

if [ "$MODE" = "dev" ]; then
    echo -e "${YELLOW}Mode: Development Server (hot reload)${NC}"
    
    # Stop existing container
    docker-compose -f docker-compose.dev.yml down
    
    # Build and run
    docker-compose -f docker-compose.dev.yml up --build
    
elif [ "$MODE" = "nextjs" ]; then
    echo -e "${YELLOW}Mode: Next.js Production Server (with dev settings)${NC}"
    
    # Build the image
    docker build -f Dockerfile.nextjs -t suiverse-nextjs:latest .
    
    # Stop existing container
    docker stop suiverse-nextjs 2>/dev/null || true
    docker rm suiverse-nextjs 2>/dev/null || true
    
    # Run container
    docker run -d \
        --name suiverse-nextjs \
        -p 3000:3000 \
        -e NEXT_PUBLIC_ENV=dev \
        -e NEXT_PUBLIC_BACKEND_URL=https://api.suiverse.org \
        -e NEXTAUTH_URL=http://localhost:3000 \
        -e NEXTAUTH_SECRET=your-secret-here \
        -e TWITTER_CLIENT_ID="${TWITTER_CLIENT_ID:-YOUR_TWITTER_CLIENT_ID}" \
        -e TWITTER_CLIENT_SECRET="${TWITTER_CLIENT_SECRET:-YOUR_TWITTER_CLIENT_SECRET}" \
        suiverse-nextjs:latest
    
    echo -e "${GREEN}✅ SuiVerse is running at http://localhost:3000${NC}"
    echo -e "${YELLOW}View logs: docker logs -f suiverse-nextjs${NC}"
    
else
    echo -e "${RED}Unknown mode: $MODE${NC}"
    echo "Usage: ./docker-run-dev.sh [dev|nextjs]"
    echo "  dev    - Development server with hot reload (default)"
    echo "  nextjs - Next.js production server with dev settings"
    exit 1
fi