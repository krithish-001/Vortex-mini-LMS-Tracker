# ── Stage 1: Build ────────────────────────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependency manifests first for better layer caching
COPY package*.json ./
RUN npm ci --prefer-offline

# Declare build-time env vars so Vite can embed them at build time
ARG VITE_API_BASE_URL=http://localhost:5000/api
ARG VITE_COURSE_ID
ARG VITE_USER_ID=demo-user-001

ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
ENV VITE_COURSE_ID=$VITE_COURSE_ID
ENV VITE_USER_ID=$VITE_USER_ID

# Copy source and build
COPY . .
RUN npm run build

# ── Stage 2: Serve with Nginx ─────────────────────────────────────────────────
FROM nginx:alpine

# Copy the built SPA into Nginx's web root
COPY --from=builder /app/dist /usr/share/nginx/html

# Nginx config for SPA — all routes fall back to index.html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
