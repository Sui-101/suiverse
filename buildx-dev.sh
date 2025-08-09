#!/bin/bash
# Build and push development-configured static build with buildx

set -e

# Configuration
REGISTRY="${DOCKER_REGISTRY:-jinwoo794533}"
IMAGE_NAME="suiverse-ui"
VERSION="${1:-v0.0.1-dev}"
PLATFORM="${PLATFORM:-linux/amd64}"

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${GREEN}🚀 Building SuiVerse (dev environment, static build) with Docker Buildx${NC}"
echo -e "${YELLOW}Registry: ${REGISTRY}/${IMAGE_NAME}:${VERSION}${NC}"
echo -e "${YELLOW}Platform: ${PLATFORM}${NC}"

# Setup buildx if needed
echo -e "\n${YELLOW}Setting up Docker Buildx...${NC}"
docker buildx create --name suiverse-builder --use 2>/dev/null || docker buildx use suiverse-builder

# Build and push using Dockerfile.dev
echo -e "\n${YELLOW}Building and pushing...${NC}"
docker buildx build \
  --platform=${PLATFORM} \
  --build-arg BUILD_DATE="$(date -u +'%Y-%m-%dT%H:%M:%SZ')" \
  --build-arg VCS_REF="$(git rev-parse --short HEAD 2>/dev/null || echo 'unknown')" \
  --build-arg VERSION="${VERSION}" \
  -f Dockerfile.dev \
  -t ${REGISTRY}/${IMAGE_NAME}:${VERSION} \
  -t ${REGISTRY}/${IMAGE_NAME}:dev \
  . \
  --push

echo -e "\n${GREEN}✅ Successfully pushed:${NC}"
echo -e "  - ${REGISTRY}/${IMAGE_NAME}:${VERSION}"
echo -e "  - ${REGISTRY}/${IMAGE_NAME}:dev"

# Example commands for users
echo -e "\n${YELLOW}To run the container:${NC}"
echo -e "docker run -d -p 3000:3000 ${REGISTRY}/${IMAGE_NAME}:${VERSION}"

echo -e "\n${YELLOW}To pull the image:${NC}"
echo -e "docker pull ${REGISTRY}/${IMAGE_NAME}:${VERSION}"