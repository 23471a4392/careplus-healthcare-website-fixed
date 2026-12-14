# CarePlus Healthcare — System Architecture

CarePlus is a full-stack, real-time clinical and hospital operations platform combining a React/TypeScript frontend, a modular Express/TypeScript API, a Prisma ORM relational database (33 normalized models), and bidirectional Socket.IO event notifications.

## High-Level Topology

```
+---------------------------+        HTTP / REST         +-------------------------------+
|  React 18 + Vite Client   | -------------------------> |  Express 4 + TypeScript API   |
|  10 Role-Based Dashboards | <------------------------- |  17 Domain Route Modules      |
|  Tailwind CSS + Lucide    |      Socket.IO Events      |  JWT Auth + RBAC + Sanitizer  |
+---------------------------+                            +---------------+---------------+
                                                                         |
                                                                   Prisma Client
                                                                         |
                                                         +---------------v---------------+
                                                         |  SQLite (Dev) / PostgreSQL    |
                                                         |  33 Clinical & Ops Models     |
                                                         +-------------------------------+
```

## Frontend Architecture (`client/src/`)

- **Public Entry**: `HospitalHomePage.tsx` with clean hospital showcase and unified Sign-In (`SignInModal.tsx` / `LoginPage.tsx`) that resolves user role strictly after credential verification.
- **Role Portals (`client/src/pages/`)**:
  - Core clinical portals: `PatientPortal`, `DoctorDashboard`, `SeniorDoctorDashboard`, `NurseDashboard`, `LabDashboard`.
  - Extended hospital operations: `PharmacyDashboard`, `HospitalAdminDashboard`, `ReceptionistDashboard`, `AccountantDashboard`, `SuperAdminDashboard`.
- **Shared Services & Hooks**: `apiClient.ts`, `clinicalApi.ts`, `operationsApi.ts`, `useApiQuery`, `useAsyncAction`, `useDebounce`, `useKeyboardShortcut`, `useLocalStorage`.
- **UI Primitives & Safety**: Global `ErrorBoundary`, `SkipLink`, `DataTable`, `StatCard`, `StatusBadge`, `ConfirmDialog`, `EmptyState`, `LoadingSkeleton`.

## Backend Architecture (`server/src/`)

- **Middleware Pipeline (`app.ts`)**:
  1. CORS policy + `securityHeaders` (helmet-equivalent HTTP security headers)
  2. `requestLogger` (latency & structured status logging)
  3. JSON parser (1 MB limit) + `sanitizeRequestBody` (XSS tag/script scrubbing)
  4. Route handlers protected by `authMiddleware` (JWT) and `requireRoles(...)` (RBAC)
  5. Centralized `errorHandler` (`AppError` + safe fallback)
- **Domain Services & Utilities**: `billing.service.ts`, `admission.service.ts`, `clinicalCoding.ts`, `pagination.ts`, `passwordPolicy.ts`, `ttlCache.ts`, `queryMonitor.ts`.
- **Real-Time Events (`realtime/socket.ts`)**: Authenticated user rooms + role broadcast rooms emit live events for appointment bookings, lab specimen updates, pharmacy dispenses, senior doctor clinical reviews, and emergency broadcasts.

## Legacy Reference Shell

The repository retains root static reference catalogs under `assets/` (documented in `docs/DATA_CATALOGS.md`) and root helper tests in `tests/`, kept separate from the React/Express production build.
