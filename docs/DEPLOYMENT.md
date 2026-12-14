# Deployment & Operations Guide

## Option 1: Docker / Docker Compose (Recommended)

1. Build and launch the full-stack production container:
   ```bash
   CAREPLUS_JWT_SECRET="replace-with-random-production-value" docker compose up --build -d
   ```
2. Verify container readiness:
   ```bash
   curl http://localhost:5000/api/health/ready
   ```
   Docker automatically checks `/api/health/live`, pushes Prisma schema state, serves compiled `client/dist` assets, and persists SQLite data in the `careplus_data` volume.

## Option 2: Direct Node.js Production Deployment

```bash
npm --prefix server ci
npm --prefix client ci
npm --prefix server run prisma:generate
npm run build:all
cd server && npx prisma db push && npm start
```

## Health Probes

- `GET /api/health`: Service banner and timestamp.
- `GET /api/health/live`: Process uptime check (HTTP 200).
- `GET /api/health/ready`: Executes `SELECT 1` against Prisma DB (HTTP 200 or HTTP 503).
