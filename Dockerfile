# ── Stage 1: Build ──────────────────────────────────────────────────────────
FROM node:22-alpine AS builder

WORKDIR /app

# Install dependencies first so this layer is cached until package-lock.json changes.
# `npm ci` enforces the lockfile exactly — no silent fallback to npm install.
COPY package.json package-lock.json ./
RUN npm ci

# Copy source files
COPY . .

# Generate static SPA output into .output/public
RUN npm run generate

# ── Stage 2: Serve ──────────────────────────────────────────────────────────
FROM nginx:1.27-alpine AS production

# Copy generated static files
COPY --from=builder /app/.output/public /usr/share/nginx/html

# Copy custom nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
