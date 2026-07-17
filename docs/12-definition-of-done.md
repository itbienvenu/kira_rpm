# 12 — Definition of Ready and Done

**Owner of:** Ready checklist, Done checklist, release readiness.  
**Precedence:** [DOC_MAP.md](DOC_MAP.md). Skill mirror: `.cursor/skills/production-engineering/SKILL.md` (must stay aligned).

---

## 1. Definition of Ready (before implementation)

A ticket/story is ready when:

- [ ] User story and acceptance criteria written ([01-engineering-principles.md](01-engineering-principles.md))
- [ ] Role impacted clear (PATIENT / DOCTOR / ADMIN)
- [ ] Privacy/security notes captured if clinical data touched
- [ ] API contract sketched or OpenAPI issue linked (if API)
- [ ] Out of scope listed
- [ ] Test ideas noted (happy + fail paths)
- [ ] Dependencies unblocked (design, env, third parties)

---

## 2. Definition of Done (feature complete)

A feature is **done** only if:

- [ ] Acceptance criteria satisfied
- [ ] Architecture respected (Router → Service → Repository; no `utils` dump)
- [ ] SOLID / KISS / DRY / YAGNI applied reasonably
- [ ] Code reviewed by a human ([07-git-workflow.md](07-git-workflow.md))
- [ ] Unit (+ required integration/API) tests pass ([05-testing-strategy.md](05-testing-strategy.md))
- [ ] Clinical golden tests updated if math/thresholds changed
- [ ] Security checks: authn/authz, validation, no secrets ([06-security.md](06-security.md))
- [ ] CI green ([08-ci-cd.md](08-ci-cd.md)) when pipeline exists; else local lint+tests green
- [ ] OpenAPI / Swagger updated for API changes ([04-api-guidelines.md](04-api-guidelines.md))
- [ ] Documentation updated in owner files ([DOC_MAP.md](DOC_MAP.md))
- [ ] i18n: no hardcoded user strings; `rw` for patient-facing
- [ ] Logging/audit without PII; monitoring considered ([10-monitoring.md](10-monitoring.md))
- [ ] Migrations safe/noted; rollback approach known ([09-deployment.md](09-deployment.md))
- [ ] Deployed to staging (or equivalent) when releasing
- [ ] Rollback verified or documented if production change

---

## 3. Production release extras

For production promotes:

- [ ] Smoke tests on staging passed
- [ ] Manual approval recorded
- [ ] Health checks green post-deploy
- [ ] Feature flags / config documented if used
- [ ] On-call / alert path known for critical features

---

## 4. Explicitly not done

Still incomplete if any of these remain:

- “Auth later”
- “Tests later”
- “Docs later”
- Video upload “just for debugging”
- CI red ignored
- Unknown `error_code` shapes
