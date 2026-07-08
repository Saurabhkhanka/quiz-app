# Stage 1: Dependencies installer
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
# Clean install only production dependencies
RUN npm ci --only=production

# Stage 2: Production runner
FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY . .

# Set environment
ENV NODE_ENV=production
ENV PORT=5009

EXPOSE 5009

# Run as non-root user for security compliance
USER node

CMD ["node", "server.js"]
