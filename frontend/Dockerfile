# syntax=docker/dockerfile:1
# AscenexaAI frontend: build the pre-rendered site, then serve it with a non-root nginx.
# Build from the repository root (the npm workspace lockfile lives there):
#   docker build -f frontend/Dockerfile -t ascenexaai-frontend .

# ---- Build -----------------------------------------------------------------
FROM node:24-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
COPY frontend/package.json frontend/
COPY backend/package.json backend/
RUN npm ci --no-audit --no-fund -w frontend --include-workspace-root=false

# Public settings baked into the build (see frontend/.env.example).
ARG VITE_SITE_URL=""
ARG VITE_CONTACT_EMAIL=""
ARG VITE_LINKEDIN_URL="https://www.linkedin.com/in/nag-pusuluri"
ENV VITE_SITE_URL=$VITE_SITE_URL \
    VITE_CONTACT_EMAIL=$VITE_CONTACT_EMAIL \
    VITE_LINKEDIN_URL=$VITE_LINKEDIN_URL

COPY frontend frontend
RUN npm run test -w frontend && npm run build -w frontend

# ---- Runtime ---------------------------------------------------------------
FROM nginxinc/nginx-unprivileged:1.29-alpine AS runtime

LABEL org.opencontainers.image.title="ascenexaai-frontend" \
      org.opencontainers.image.description="AscenexaAI website and Decision Grade tool (static, pre-rendered)"

COPY frontend/nginx/default.conf /etc/nginx/conf.d/default.conf
COPY frontend/nginx/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=build /app/frontend/dist /usr/share/nginx/html

EXPOSE 8080
USER 101
HEALTHCHECK --interval=30s --timeout=3s --retries=3 CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1
