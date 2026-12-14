## Summary
Describe the clinical, security, infrastructure, or testing change included in this Pull Request.

## Category
- [ ] Feature / Portal Enhancement
- [ ] Bug Fix
- [ ] Security / RBAC Hardening
- [ ] Automated Tests
- [ ] Documentation / DevOps

## Verification Checklist
- [ ] `npm test` passes
- [ ] `npm --prefix server run build && npm --prefix server test` passes
- [ ] `npm --prefix client run build && npm --prefix client test` passes
- [ ] No `.env`, secrets, or PII artifacts included in diff
