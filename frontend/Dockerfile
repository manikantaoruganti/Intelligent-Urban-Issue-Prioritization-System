# Stage 1: Build the React + TypeScript frontend application
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependency manifests (package-lock.json is optional)
COPY package.json package-lock.json* ./

# Install dependencies cleanly whether package-lock.json exists or not
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

# Copy source code and config files required for Vite build (all exist inside frontend/)
COPY src ./src
COPY index.html ./
COPY vite.config.ts ./
COPY tsconfig*.json ./
COPY tailwind.config.js ./
COPY postcss.config.js ./
COPY eslint.config.js ./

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

# Copy custom Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
