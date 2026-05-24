# Base Project – single Dockerfile (frontend + backend)
# Production: build frontend, serve from NestJS. Dev target: backend only, mount source.

FROM node:20-alpine AS frontend-build
WORKDIR /app
ARG VITE_API_BASE=
ENV VITE_API_BASE=${VITE_API_BASE}
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM node:20-alpine AS backend-deps
WORKDIR /app
COPY backend/server/package*.json ./
RUN npm ci
COPY backend/server/prisma ./prisma
RUN npx prisma generate --schema prisma/schema.prisma

FROM node:20-alpine AS backend-build
WORKDIR /app
COPY --from=backend-deps /app/node_modules ./node_modules
COPY backend/server/ ./
RUN npx prisma generate --schema prisma/schema.prisma
RUN npm run build

FROM node:20-alpine AS backend-dev
WORKDIR /app
RUN apk add --no-cache curl postgresql-client
COPY --from=backend-deps /app/node_modules ./node_modules
COPY backend/server/ ./
RUN npx prisma generate --schema prisma/schema.prisma
EXPOSE 3000
CMD ["npm", "run", "start:dev"]

FROM node:20-alpine AS production
ENV NODE_ENV=production
RUN apk add --no-cache curl postgresql-client su-exec
RUN addgroup -S nodejs && adduser -S nestjs -G nodejs
WORKDIR /app
COPY --from=backend-deps /app/node_modules ./node_modules
COPY --from=backend-build /app/dist ./dist
COPY --from=frontend-build /app/dist ./dist/client
COPY --from=backend-build /app/prisma ./prisma
COPY --from=backend-build /app/generated ./generated
COPY backend/server/package*.json ./
COPY backend/server/entrypoint.sh ./
COPY docker-entrypoint-prod.sh /docker-entrypoint-prod.sh
RUN chmod +x /app/entrypoint.sh /docker-entrypoint-prod.sh && chown -R nestjs:nodejs /app
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
  CMD curl -f http://localhost:3000/api/health/ping || exit 1
EXPOSE 3000
USER root
CMD ["/docker-entrypoint-prod.sh"]
