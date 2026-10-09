FROM node:20-alpine

WORKDIR /app

# Ensure health check utility is explicitly available
RUN apk add --no-cache wget

# Copy dependency manifests (package-lock.json is optional)
COPY package.json package-lock.json* ./

# Install production dependencies cleanly
RUN if [ -f package-lock.json ]; then npm ci --only=production; else npm install --only=production; fi

# Copy backend application source files
COPY server.js ./
COPY config ./config
COPY controllers ./controllers
COPY routes ./routes
COPY services ./services
COPY data ./data
COPY scripts ./scripts

# Create data directory for JSON persistence and grant permissions to non-root user 'node'
RUN mkdir -p /app/data && chown -R node:node /app

# Switch to non-root node user for container security
USER node

# Expose backend application port
EXPOSE 3001

# Default environment variables
ENV PORT=3001 \
    HOST=0.0.0.0 \
    DATA_FILE=/app/data/issues.json \
    NODE_ENV=production

CMD ["node", "server.js"]
