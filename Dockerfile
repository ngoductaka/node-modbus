# Use Node 20 (LTS) on Debian Bookworm Slim
FROM node:20-bookworm-slim AS builder

WORKDIR /app

# Install build dependencies for 'serialport' native modules
RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

# Install app dependencies
COPY package*.json ./
RUN npm install

# Build TypeScript to Javascript
COPY . .
RUN npm run build

# --- Production Image ---
FROM node:20-bookworm-slim

WORKDIR /app

# Install udev for serial port discovery/permissions in Docker
RUN apt-get update && apt-get install -y \
    udev \
    && rm -rf /var/lib/apt/lists/*

# Copy built assets
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY package*.json ./
COPY .env ./

# Define volume for logs tracking
VOLUME ["/app/logs"]

# Set environment to production
ENV NODE_ENV=production

# Run the app
CMD ["node", "dist/index.js"]
