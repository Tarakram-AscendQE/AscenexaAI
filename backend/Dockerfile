# syntax=docker/dockerfile:1
# AscenexaAI blog API. Build from the repository root (the npm workspace lockfile lives there):
#   docker build -f backend/Dockerfile -t ascenexaai-backend .

# ---- Build -----------------------------------------------------------------
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY backend/package.json backend/
COPY frontend/package.json frontend/
RUN npm ci --no-audit --no-fund -w backend --include-workspace-root=false
COPY backend backend
RUN npm run test -w backend && npm run build -w backend

# ---- Production dependencies only ------------------------------------------
FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY backend/package.json backend/
COPY frontend/package.json frontend/
RUN npm ci --no-audit --no-fund --omit=dev -w backend --include-workspace-root=false

# ---- Runtime ---------------------------------------------------------------
FROM node:24-alpine AS runtime
LABEL org.opencontainers.image.title="ascenexaai-backend" \
      org.opencontainers.image.description="AscenexaAI blog API (Express, MySQL)"
ENV NODE_ENV=production PORT=4000 UPLOAD_DIR=/data/uploads/blogs TRUST_PROXY=1
WORKDIR /app
COPY --from=deps /app/node_modules node_modules
COPY --from=build /app/backend/dist backend/dist
COPY backend/package.json backend/
COPY backend/db backend/db
RUN mkdir -p /data/uploads/blogs && chown -R node:node /data
USER node
WORKDIR /app/backend
EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=3s --retries=3 CMD wget -qO- http://127.0.0.1:4000/healthz || exit 1
CMD ["node", "dist/server.js"]
