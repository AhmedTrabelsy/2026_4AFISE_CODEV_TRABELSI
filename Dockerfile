# Multi-stage Dockerfile for Next.js application

# ---- Build stage ----
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependency files first for better layer caching
COPY package.json package-lock.json ./

RUN npm ci

# Copy source code
COPY . .

# Build the Next.js application
RUN npm run build

# ---- Run stage ----
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

# Copy only necessary files from builder
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/public ./public

# Ensure runtime persistence directories exist (overridden by ./data:/app/data volume in compose)
RUN mkdir -p /app/data/profiles /app/data/saves

# Next.js collects completely anonymous telemetry data
ENV NEXT_TELEMETRY_DISABLED=1

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["npm", "start"]
