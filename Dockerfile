# Stage 1: Build the React + TypeScript frontend application
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies based on lockfile
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

# Copy source code and config files from frontend/ directory
COPY frontend/src ./src
COPY frontend/index.html ./
COPY frontend/vite.config.ts ./
COPY frontend/tsconfig*.json ./
COPY frontend/tailwind.config.js ./
COPY frontend/postcss.config.js ./
COPY frontend/eslint.config.js ./

# Build argument for API base URL (defaults to relative /api for Nginx reverse proxying)
ARG VITE_API_URL=/api
ENV VITE_API_URL=${VITE_API_URL}

# Build static SPA assets into dist/
RUN npm run build

# Stage 2: Serve static production assets with Nginx
FROM nginx:alpine

# Remove default Nginx website
RUN rm -rf /usr/share/nginx/html/*

# Copy built frontend assets from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy custom Nginx configuration from frontend/ directory
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
