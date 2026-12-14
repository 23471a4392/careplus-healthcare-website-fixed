# Security & Clinical Data Protection Policy

## Authentication & Credential Hygiene

- **Unified Sign-In**: `POST /api/auth/login` returns identical generic invalid-credential messages whether the email does not exist or the passphrase fails, preventing user enumeration.
- **Role Integrity**: Public registration (`POST /api/auth/register`) strictly enforces `PATIENT` assignment; privileged staff accounts can only be provisioned or modified by `SUPER_ADMIN` / `HOSPITAL_ADMIN`.
- **Password Policy**: Validated via `server/src/utils/passwordPolicy.ts` (minimum length, uppercase, lowercase, digit, and symbol complexity checks) prior to bcrypt hashing.
- **Secret Management**: Environment files (`.env`, `server/.env`) are excluded in `.gitignore`. Use `server/example.env` exclusively as an unpopulated template with non-sensitive placeholders.

## Defense-in-Depth Controls

1. **HTTP Security Headers** (`securityHeaders.middleware.ts`): Enforces `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `X-XSS-Protection`.
2. **Request Body Sanitization** (`utils/sanitizer.ts`): Strips dangerous inline script tags and normalizes string payloads across all JSON request bodies.
3. **Rate Limiting** (`rateLimit.middleware.ts`): Bounded sliding-window request throttling for authentication and sensitive mutation endpoints.
4. **Role-Based Access Control** (`rbac.middleware.ts`): Every clinical, diagnostic, billing, and administrative route explicitly declares allowed roles via `requireRoles(...)`.
5. **Audit Trail** (`audit.middleware.ts`, `compliance.routes.ts`): Captures actor ID, action type, resource target, and timestamp in Prisma `AuditLog`.

## Reporting Issues

Never open public issues containing clinical test payloads, private keys, or credentials. Rotate any accidentally exposed configuration immediately.
