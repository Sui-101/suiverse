# ==============================================================================
# Multi-stage production Dockerfile for Next.js static export
# Optimized for security, performance, and minimal image size
# ==============================================================================

# Stage 1: Dependencies installation
# Using Alpine for smaller image size and better security
FROM node:20-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Copy package files for better caching
COPY package.json package-lock.json* ./
COPY .npmrc* ./

# Install production dependencies with exact versions
# Use npm ci for faster, reliable, reproducible builds
RUN npm ci --only=production

# Stage 2: Development dependencies for building
FROM node:20-alpine AS dev-deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json* ./
COPY .npmrc* ./

# Install all dependencies including devDependencies
RUN npm ci

# Stage 3: Build the application
FROM node:20-alpine AS builder
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Copy dependencies from dev-deps stage
COPY --from=dev-deps /app/node_modules ./node_modules
COPY . .

# Set environment variables for build
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

# Build the static export
RUN npm run build

# Stage 4: Production server with Next.js standalone
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Add non-root user
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy standalone build
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Set production environment variables
# ENV NEXT_PUBLIC_ENV=dev
ENV NEXT_PUBLIC_BACKEND_URL=https://api.suiverse.org
ENV NEXT_PUBLIC_API_URL=https://api.suiverse.org
ENV NEXT_PUBLIC_ADMIN_EMAILS=admin@example.com

USER nextjs

EXPOSE 3000

ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD node -e "require('http').get('http://localhost:3000/api/health', (r) => r.statusCode === 200 ? process.exit(0) : process.exit(1))"

# Start Next.js server
CMD ["node", "server.js"]

# ==============================================================================
# Build arguments for versioning and metadata
# ==============================================================================
ARG BUILD_DATE
ARG VCS_REF
ARG VERSION

# Labels for container metadata
LABEL org.opencontainers.image.created="${BUILD_DATE}" \
      org.opencontainers.image.authors="SuiVerse Team" \
      org.opencontainers.image.url="https://suiverse.org" \
      org.opencontainers.image.documentation="https://github.com/Sui-101/suiverse" \
      org.opencontainers.image.source="https://github.com/Sui-101/suiverse" \
      org.opencontainers.image.version="${VERSION}" \
      org.opencontainers.image.revision="${VCS_REF}" \
      org.opencontainers.image.vendor="SuiVerse" \
      org.opencontainers.image.licenses="MIT" \
      org.opencontainers.image.title="SuiVerse" \
      org.opencontainers.image.description="Production-ready SuiVerse application"