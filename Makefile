# SuiVerse Docker Makefile
.PHONY: help build push buildx-setup buildx clean test run stop

# Default values
REGISTRY ?= jinwoo794533
IMAGE_NAME ?= suiverse-ui
VERSION ?= v0.0.1
PLATFORM ?= linux/amd64
PORT ?= 80

# Colors
GREEN := \033[0;32m
YELLOW := \033[1;33m
RED := \033[0;31m
NC := \033[0m

help: ## Show this help message
	@echo '${GREEN}SuiVerse Docker Build Commands${NC}'
	@echo ''
	@echo 'Usage:'
	@echo '  ${YELLOW}make${NC} ${GREEN}<target>${NC}'
	@echo ''
	@echo 'Targets:'
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  ${YELLOW}%-15s${NC} %s\n", $$1, $$2}' $(MAKEFILE_LIST)
	@echo ''
	@echo 'Examples:'
	@echo '  ${YELLOW}make buildx${NC}         # Build and push with buildx'
	@echo '  ${YELLOW}make buildx VERSION=v1.0.0${NC}'
	@echo '  ${YELLOW}make run${NC}            # Run locally'

build: ## Build the application
	@echo '${GREEN}Building Next.js application...${NC}'
	npm ci
	npm run build:static

buildx-setup: ## Setup Docker buildx
	@echo '${YELLOW}Setting up Docker buildx...${NC}'
	docker buildx create --name suiverse-builder --use 2>/dev/null || docker buildx use suiverse-builder
	docker buildx inspect --bootstrap

buildx: buildx-setup ## Build and push with buildx (default: linux/amd64)
	@echo '${GREEN}Building and pushing ${REGISTRY}/${IMAGE_NAME}:${VERSION}${NC}'
	@echo '${YELLOW}Platform: ${PLATFORM}${NC}'
	docker buildx build \
		--platform=${PLATFORM} \
		--build-arg BUILD_DATE="$$(date -u +'%Y-%m-%dT%H:%M:%SZ')" \
		--build-arg VCS_REF="$$(git rev-parse --short HEAD 2>/dev/null || echo 'unknown')" \
		--build-arg VERSION="${VERSION}" \
		-t ${REGISTRY}/${IMAGE_NAME}:${VERSION} \
		-t ${REGISTRY}/${IMAGE_NAME}:latest \
		. \
		--push
	@echo '${GREEN}✅ Successfully pushed!${NC}'

buildx-multi: buildx-setup ## Build and push for multiple platforms
	@echo '${GREEN}Building for multiple platforms...${NC}'
	docker buildx build \
		--platform=linux/amd64,linux/arm64 \
		--build-arg BUILD_DATE="$$(date -u +'%Y-%m-%dT%H:%M:%SZ')" \
		--build-arg VCS_REF="$$(git rev-parse --short HEAD 2>/dev/null || echo 'unknown')" \
		--build-arg VERSION="${VERSION}" \
		-t ${REGISTRY}/${IMAGE_NAME}:${VERSION} \
		-t ${REGISTRY}/${IMAGE_NAME}:latest \
		. \
		--push

buildx-local: buildx-setup ## Build for local platform only
	@echo '${YELLOW}Building for local testing...${NC}'
	docker buildx build \
		--platform=${PLATFORM} \
		--build-arg BUILD_DATE="$$(date -u +'%Y-%m-%dT%H:%M:%SZ')" \
		--build-arg VCS_REF="$$(git rev-parse --short HEAD 2>/dev/null || echo 'unknown')" \
		--build-arg VERSION="${VERSION}" \
		-t ${REGISTRY}/${IMAGE_NAME}:${VERSION} \
		-t ${REGISTRY}/${IMAGE_NAME}:latest \
		. \
		--load

test: ## Test the Docker image
	@echo '${YELLOW}Testing Docker image...${NC}'
	docker run --rm -d --name suiverse-test -p 8080:80 ${REGISTRY}/${IMAGE_NAME}:latest
	@sleep 3
	@if curl -f http://localhost:8080/health > /dev/null 2>&1; then \
		echo '${GREEN}✅ Health check passed!${NC}'; \
		docker stop suiverse-test; \
	else \
		echo '${RED}❌ Health check failed!${NC}'; \
		docker stop suiverse-test; \
		exit 1; \
	fi

run: ## Run the container
	@echo '${GREEN}Starting SuiVerse on port ${PORT}...${NC}'
	docker run -d \
		--name suiverse \
		-p ${PORT}:80 \
		--restart unless-stopped \
		${REGISTRY}/${IMAGE_NAME}:${VERSION}
	@echo '${GREEN}✅ SuiVerse is running at http://localhost:${PORT}${NC}'

run-dev: ## Run in development mode with hot reload
	@echo '${GREEN}Starting SuiVerse in development mode...${NC}'
	docker-compose -f docker-compose.dev.yml up --build

run-nextjs: ## Run Next.js server with dev settings
	@echo '${GREEN}Building and running Next.js server...${NC}'
	docker build -f Dockerfile.nextjs -t suiverse-nextjs:latest .
	docker stop suiverse-nextjs 2>/dev/null || true
	docker rm suiverse-nextjs 2>/dev/null || true
	docker run -d \
		--name suiverse-nextjs \
		-p 3000:3000 \
		-e NEXT_PUBLIC_ENV=dev \
		-e NEXT_PUBLIC_BACKEND_URL=https://api.suiverse.org \
		${REGISTRY}/suiverse-nextjs:latest
	@echo '${GREEN}✅ SuiVerse is running at http://localhost:3000${NC}'

stop: ## Stop the container
	@echo '${YELLOW}Stopping SuiVerse...${NC}'
	docker stop suiverse || true
	docker rm suiverse || true

logs: ## Show container logs
	docker logs -f suiverse

clean: ## Clean up everything
	@echo '${RED}Cleaning up...${NC}'
	docker stop suiverse || true
	docker rm suiverse || true
	docker buildx rm suiverse-builder || true
	rm -rf .next out node_modules/.cache
	@echo '${GREEN}✅ Cleanup complete${NC}'

# Shortcuts
push: buildx ## Alias for buildx
quick: buildx ## Quick build and push