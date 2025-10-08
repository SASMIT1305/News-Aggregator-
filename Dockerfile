# Multi-stage Dockerfile for News Aggregator

# Stage 1: Build frontend
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package.json frontend/yarn.lock ./
RUN yarn install --frozen-lockfile
COPY frontend/ ./
RUN yarn build

# Stage 2: Setup backend
FROM node:20-alpine AS backend-setup
WORKDIR /app/backend-node
COPY backend-node/package.json ./
RUN npm install --production

# Stage 3: Production image
FROM node:20-alpine
WORKDIR /app

# Install nginx for serving frontend
RUN apk add --no-cache nginx

# Copy backend
COPY --from=backend-setup /app/backend-node/node_modules ./backend-node/node_modules
COPY backend-node/ ./backend-node/

# Copy built frontend
COPY --from=frontend-builder /app/frontend/build ./frontend/build

# Configure nginx
RUN mkdir -p /run/nginx
COPY nginx.conf /etc/nginx/nginx.conf

# Expose ports
EXPOSE 80 8001

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:8001/api/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1); })"

# Start script
COPY start.sh /start.sh
RUN chmod +x /start.sh

CMD ["/start.sh"]
