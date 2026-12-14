# Multi-stage CarePlus Healthcare full-stack production image
FROM node:20-alpine AS builder
WORKDIR /app

# Install server and client dependencies
COPY server/package*.json ./server/
COPY client/package*.json ./client/
RUN npm --prefix server ci && npm --prefix client ci

# Copy application sources and compile backend + frontend
COPY server ./server
COPY client ./client
RUN npm --prefix server run prisma:generate \
  && npm --prefix server run build \
  && npm --prefix client run build

FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=5000

COPY --from=builder /app/server/package*.json ./server/
COPY --from=builder /app/server/dist ./server/dist
COPY --from=builder /app/server/prisma ./server/prisma
COPY --from=builder /app/server/node_modules ./server/node_modules
COPY --from=builder /app/client/dist ./client/dist
COPY docs ./docs

WORKDIR /app/server
EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://127.0.0.1:5000/api/health/live || exit 1

CMD ["sh", "-c", "npx prisma db push && node dist/server.js"]
