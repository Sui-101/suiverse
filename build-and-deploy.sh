#!/bin/bash
# Production build and deployment script for SuiVerse

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
IMAGE_NAME="suiverse-ui"
REGISTRY="${DOCKER_REGISTRY:-jinwoo794533}"
VERSION="${VERSION:-v0.0.1}"
PLATFORM="${PLATFORM:-linux/amd64}"
BUILD_DATE=$(date -u +'%Y-%m-%dT%H:%M:%SZ')
VCS_REF=$(git rev-parse --short HEAD)

echo -e "${GREEN}🚀 Building SuiVerse for production...${NC}"
echo -e "${YELLOW}Version: ${VERSION}${NC}"
echo -e "${YELLOW}Commit: ${VCS_REF}${NC}"

# Step 1: Clean previous builds
echo -e "\n${YELLOW}Cleaning previous builds...${NC}"
rm -rf .next out node_modules/.cache

# Step 2: Install dependencies
echo -e "\n${YELLOW}Installing dependencies...${NC}"
npm ci

# Step 3: Run tests (optional)
# echo -e "\n${YELLOW}Running tests...${NC}"
# npm test

# Step 4: Build the application
echo -e "\n${YELLOW}Building Next.js application...${NC}"
npm run build:static

# Step 5: Setup Docker Buildx
echo -e "\n${YELLOW}Setting up Docker Buildx...${NC}"
docker buildx create --name suiverse-builder --use 2>/dev/null || docker buildx use suiverse-builder
docker buildx inspect --bootstrap

# Step 6: Build Docker image with Buildx
echo -e "\n${YELLOW}Building Docker image with Buildx...${NC}"
echo -e "${YELLOW}Platform: ${PLATFORM}${NC}"

# Build without push for local testing first
docker buildx build \
  --platform=${PLATFORM} \
  --build-arg BUILD_DATE="${BUILD_DATE}" \
  --build-arg VCS_REF="${VCS_REF}" \
  --build-arg VERSION="${VERSION}" \
  -t ${REGISTRY}/${IMAGE_NAME}:${VERSION} \
  -t ${REGISTRY}/${IMAGE_NAME}:latest \
  --load \
  .

# Step 7: Test the image locally (only for linux/amd64)
if [ "${PLATFORM}" = "linux/amd64" ] && [ "${SKIP_TEST}" != "true" ]; then
    echo -e "\n${YELLOW}Testing Docker image locally...${NC}"
    docker run --rm -d --name suiverse-test -p 8080:80 ${REGISTRY}/${IMAGE_NAME}:latest
    sleep 5

    if curl -f http://localhost:8080/health > /dev/null 2>&1; then
        echo -e "${GREEN}✅ Health check passed!${NC}"
        docker stop suiverse-test
    else
        echo -e "${RED}❌ Health check failed!${NC}"
        docker stop suiverse-test
        exit 1
    fi
else
    echo -e "${YELLOW}Skipping local test (platform: ${PLATFORM})${NC}"
fi

# Step 8: Push to registry
if [ "${PUSH_TO_REGISTRY}" = "true" ]; then
    echo -e "\n${YELLOW}Pushing to registry with buildx...${NC}"
    docker buildx build \
      --platform=${PLATFORM} \
      --build-arg BUILD_DATE="${BUILD_DATE}" \
      --build-arg VCS_REF="${VCS_REF}" \
      --build-arg VERSION="${VERSION}" \
      -t ${REGISTRY}/${IMAGE_NAME}:${VERSION} \
      -t ${REGISTRY}/${IMAGE_NAME}:latest \
      --push \
      .
    echo -e "${GREEN}✅ Image pushed to registry!${NC}"
fi

# Step 8: Generate deployment artifacts
echo -e "\n${YELLOW}Generating deployment artifacts...${NC}"
mkdir -p deployment

# Create deployment docker-compose
cat > deployment/docker-compose.prod.yml << EOF
version: '3.8'

services:
  suiverse:
    image: ${REGISTRY}/${IMAGE_NAME}:${VERSION}
    container_name: suiverse-prod
    restart: always
    ports:
      - "80:80"
      - "443:443"
    environment:
      - NODE_ENV=production
    volumes:
      - /etc/letsencrypt:/etc/letsencrypt:ro
      - ./nginx-ssl.conf:/etc/nginx/conf.d/ssl.conf:ro
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "5"
EOF

# Create nginx SSL config template
cat > deployment/nginx-ssl.conf << 'EOF'
server {
    listen 443 ssl http2;
    server_name suiverse.org www.suiverse.org;

    ssl_certificate /etc/letsencrypt/live/suiverse.org/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/suiverse.org/privkey.pem;
    
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    
    include /etc/nginx/conf.d/default.conf;
}

server {
    listen 80;
    server_name suiverse.org www.suiverse.org;
    return 301 https://$server_name$request_uri;
}
EOF

echo -e "\n${GREEN}✅ Build completed successfully!${NC}"
echo -e "${YELLOW}Docker image: ${IMAGE_NAME}:${VERSION}${NC}"
echo -e "${YELLOW}Deployment files in: ./deployment/${NC}"

# Display next steps
echo -e "\n${GREEN}Next steps:${NC}"
echo "1. Copy deployment files to your server"
echo "2. Set up SSL certificates with Let's Encrypt"
echo "3. Run: docker-compose -f docker-compose.prod.yml up -d"
echo "4. Monitor logs: docker-compose -f docker-compose.prod.yml logs -f"