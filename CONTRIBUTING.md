# Contributing to CarePlus Healthcare

## Branch & Pull Request Workflow

1. Branch from up-to-date `master` using descriptive prefixes: `feat/`, `fix/`, `test/`, `security/`, `docs/`, or `chore/`.
2. Keep changes focused and modular; write co-located unit tests alongside new helpers, services, or middleware.
3. Follow Conventional Commits (e.g., `feat(clinical): add SOAP note export helper`).
4. Run full verification prior to opening a Pull Request:
   ```bash
   npm run verify
   npm run quality:check
   ```
5. Never commit `.env`, database files (`*.db`), private keys, or hard-coded credentials.
