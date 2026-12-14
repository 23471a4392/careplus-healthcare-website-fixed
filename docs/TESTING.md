# Testing Strategy & Verification Guide

CarePlus maintains automated test coverage across all three workspace layers:

## Test Suites

| Layer | Command | Scope |
| :--- | :--- | :--- |
| Root Utilities | `npm test` | Legacy formatting & catalog helper unit coverage (`tests/*.test.js`) |
| Client Unit & API | `npm --prefix client test` | Clinical utils, triage, telemetry, hooks, and typed API service wrappers |
| Server Unit & Supertest | `npm --prefix server test` | Express API lifecycles, auth/RBAC/audit middleware, services, and Socket.IO helpers |
| Full Gate | `npm run verify` | Runs root tests, server `tsc` build, server tests, client Vite build, and client tests |

## Environment Notes

- Server integration suites bind ephemeral localhost ports via `supertest` and connect to the configured Prisma SQLite test/dev database.
- Ensure `npx --prefix server prisma generate` has been executed after installing dependencies so `@prisma/client` types match `server/prisma/schema.prisma`.
