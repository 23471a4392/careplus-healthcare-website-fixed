# CarePlus Healthcare Management System

A full-stack, enterprise-grade healthcare management system built with **React (TypeScript)**, **Tailwind CSS**, **Node.js (Express)**, **Prisma ORM**, and **Socket.IO** for real-time clinical workflows.

---

## Key Capabilities

* **Unified Public Landing & Clean Role-Aware Sign-In**:
  * Professional hospital landing page with specialties, doctor directory, and unified email/password login that automatically routes verified users to their assigned portal.
* **10 Role-Based Clinical & Operations Portals**:
  1. **Patient**: Appointments, physician directory, health records, prescriptions, lab results, vitals telemetry, health articles, and emergency card.
  2. **Doctor**: Visit queue, availability toggle, prescriptions, lab orders, and senior doctor review escalation.
  3. **Senior Doctor**: Clinical case oversight, treatment approvals, change requests, and critical case escalation.
  4. **Nurse**: Inpatient ward roster, bed locator, vitals tracking, and medication schedule logs.
  5. **Lab Technician**: End-to-end specimen lifecycle (`PENDING` -> `ACCEPTED` -> `SAMPLE_COLLECTED` -> `PROCESSING` -> `RESULT_READY` -> `COMPLETED`).
  6. **Pharmacist**: Prescription fulfillment queue, dispensing, and low-stock inventory alerts.
  7. **Hospital Admin**: Hospital bed management grid, staff directory, emergency broadcasts, and audit trails.
  8. **Super Admin**: Multi-tenant governance and system configuration.
  9. **Receptionist**: Patient check-in, walk-in booking, and bed occupancy lookup.
  10. **Accountant**: Invoicing, payment recording, and insurance claim tracking.

* **Real-Time WebSocket Pipeline (Socket.IO)**:
  * Instant cross-portal alerts without page refresh across appointments, lab orders, pharmacy dispensing, and senior reviews.
* **Strict Double-Booking Prevention**:
  * Database-level unique constraints prevent overlapping physician appointment slots.

---

## Technology Stack

* **Frontend**: React 18, TypeScript, Tailwind CSS, Vite, Lucide Icons, Socket.IO Client
* **Backend**: Node.js, Express, TypeScript, Socket.IO Server, JWT Auth, Bcrypt
* **Database**: Prisma ORM, 33 Normalized Data Models, SQLite (Dev) / PostgreSQL (Prod)
* **Testing & DevOps**: Jest, Supertest, Docker, Docker Compose, OpenAPI 3.0.3

---

## Environment Variables (`.env`)

Copy `server/example.env` to `server/.env` before starting the backend locally:

| Variable | Description | Default |
| :--- | :--- | :--- |
| `PORT` | Express + Socket.IO HTTP port | `5000` |
| `DATABASE_URL` | Prisma datasource connection string | `file:./careplus.db` |
| `JWT_SECRET` | Cryptographic signing value for session JWTs | Set locally in `server/.env` |
| `JWT_EXPIRES_IN` | Access expiration window | `7d` |
| `CORS_ORIGIN` | Comma-separated allowed browser origins | `http://localhost:5173,http://localhost:3000` |
| `NODE_ENV` | Runtime environment mode | `development` |

---

## Getting Started

### 1. Installation
```bash
npm install --prefix server
npm install --prefix client
npm install
```

### 2. Database Migration & Seed
```bash
cd server
npx prisma db push
npx tsx prisma/seed.ts
cd ..
```

### 3. Build, Test & Run
```bash
# Build both workspaces
npm run build:all

# Run full workspace verification & hygiene checks
npm run verify
npm run quality:check

# Start backend (port 5000) and frontend (port 3000)
npm run dev:server
npm run dev:client
```

### 4. API & Architecture Documentation

* OpenAPI Specification: [`docs/openapi.yaml`](docs/openapi.yaml) (served live at `/api/docs` & `/api/openapi.yaml`)
* System Architecture: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
* REST & WebSocket Reference: [`docs/API_REFERENCE.md`](docs/API_REFERENCE.md)
* Security Controls: [`docs/SECURITY.md`](docs/SECURITY.md)
* Testing & Deployment: [`docs/TESTING.md`](docs/TESTING.md) | [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)
