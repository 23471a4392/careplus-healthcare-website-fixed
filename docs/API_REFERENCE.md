# CarePlus Healthcare — REST & WebSocket API Reference

Base URL (local development): `http://localhost:5000`  
Machine-readable OpenAPI 3.0.3 spec: `GET /api/openapi.yaml` and `GET /api/docs`.

## Authentication Header

Protected routes require a standard HTTP header with a signed JWT issued by `POST /api/auth/login`:

```http
Authorization: Bearer <signed-jwt>
```

## Endpoint Groups

| Module | Base Path | Key Capabilities |
| :--- | :--- | :--- |
| Health & Docs | `/api/health`, `/api/docs` | Liveness (`/live`), DB readiness (`/ready`), OpenAPI spec |
| Auth & Account | `/api/auth` | Login, patient self-signup, profile `/me`, `/change-password`, `/audit-history` |
| Appointments | `/api/appointments` | Book with slot lock, doctor accept/reschedule/complete, real-time alerts |
| Doctors | `/api/doctors` | Filterable specialist catalog (TTL-cached) |
| Clinical & EHR | `/api/clinical` | Vitals, prescriptions, treatment plans, senior doctor review approvals |
| Lab Workflow | `/api/labs` | Full lifecycle: `PENDING -> ACCEPTED -> SAMPLE_COLLECTED -> PROCESSING -> RESULT_READY -> COMPLETED` |
| Pharmacy | `/api/pharmacy` | Prescription fulfillment queue, dispensing, stock checks |
| Nurse Station | `/api/nurse` | Inpatient ward beds, patient monitoring, medication logs |
| Hospital | `/api/hospital` | Bed census, emergency alerts, department overview |
| Diagnostics | `/api/diagnostics` | ICD-10 diagnoses and radiology imaging reports |
| Schedule | `/api/schedule` | Doctor availability slots and leave request approvals |
| Admissions | `/api/admissions` | Patient inpatient admit, transfer, and discharge |
| Billing | `/api/billing` | Itemized invoices, payment recording, insurance policies |
| Inventory | `/api/inventory` | Low-stock medicine threshold alerts, supplier restocking |
| Messaging | `/api/messaging` | Clinician-to-clinician / care-team direct message threads |
| Notifications | `/api/notifications` | Unread count, mark-read, channel preferences (`/preferences`) |
| Admin & Compliance | `/api/admin`, `/api/compliance` | Staff directory, user status toggles, telemetry, HIPAA audit summary |

## WebSocket Events (Socket.IO)

Clients connect to `/` with their JWT in `socket.handshake.auth.jwt`. Server joins rooms by `user:<id>` and `role:<ROLE_NAME>`:
- `appointment:created`, `appointment:updated`
- `lab:ordered`, `lab:status_updated`, `lab:completed`
- `prescription:created`, `prescription:dispensed`
- `review:requested`, `review:completed`
- `notification:new`, `hospital:emergency`
