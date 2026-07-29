# ============================================
# Stage 1: Dependencies Installation Stage
# ============================================

# IMPORTANT: Node.js Version Maintenance
# This Dockerfile uses Node.js 24-alpine, which was the latest LTS version at the time of writing.
# To ensure security and compatibility, regularly update the NODE_VERSION ARG to the latest LTS version.
ARG NODE_VERSION=24-alpine

# IMPORTANT: Nginx Version Maintenance
# Pinned to a specific minor version (like NODE_VERSION above) for reproducible builds.
# ARGs used in a later FROM must be declared here, before the first FROM.
ARG NGINX_VERSION=1.30-alpine

FROM node:${NODE_VERSION} AS dependencies

# Set working directory
WORKDIR /app

# Copy package-related files first to leverage Docker's caching mechanism.
# This project only uses pnpm (see pnpm-lock.yaml) — no npm/yarn detection needed.
COPY package.json pnpm-lock.yaml ./

# Install project dependencies with frozen lockfile for reproducible builds (--ignore-scripts prevents error: husky not found)
RUN --mount=type=cache,target=/root/.local/share/pnpm/store \
  corepack enable pnpm && pnpm install --frozen-lockfile --ignore-scripts

# ============================================
# Stage 2: Build application
# ============================================

FROM node:${NODE_VERSION} AS builder

# Set working directory
WORKDIR /app

# Copy project dependencies from dependencies stage
COPY --from=dependencies /app/node_modules ./node_modules

# Copy application source code
COPY . .

ENV NODE_ENV=production

# Vite build → static files in dist/. Uses build:base (not build) because
# vite.config.ts sets base: '/reactfast-craft-recipe/' for GitHub Pages —
# this image serves from the domain root instead, so --base=/ overrides it
# for this build only. GitHub Pages' own CI still runs plain `pnpm build`.
#
# ALTERNATIVE: to instead serve under /reactfast-craft-recipe/ (matching
# GitHub Pages exactly, so this and the Pages build share one dist/ output
# with no override) — change `pnpm run build:base` below to plain
# `pnpm build`, and swap to Option B in nginx.conf (see its comments).
RUN corepack enable pnpm && pnpm run build:base

# ============================================
# Stage 3: Run application
# ============================================
# This is a Vite SPA — the build produces static files
# (dist/), not a Node.js server. Serving it just needs a lightweight static
# file server, so the final image doesn't need Node.js at all.

FROM nginx:${NGINX_VERSION} AS runner

# Copy the built static files into nginx's web root
COPY --from=builder /app/dist /usr/share/nginx/html

# SPA fallback routing (react-router) — without this, refreshing any
# non-root route (e.g. /recipes) would 404 instead of loading the app.
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port 80 to allow HTTP traffic
EXPOSE 80

# Start nginx in the foreground (required for Docker to track the process)
CMD ["nginx", "-g", "daemon off;"]


# ===== Building an image and running it manually =====
# docker builder -t test-craft .
# docker run --rm -it -p 80:80 test-craft
# ctrl + c
# docker image rm test-craft
# docker builder prune (optional)