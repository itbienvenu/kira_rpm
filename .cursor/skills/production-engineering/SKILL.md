---
name: production-engineering
description: >-
  Enforces enterprise production quality for Kira RPM — testing, security,
  observability, API contracts, accessibility, and release readiness. Use when
  implementing features, reviewing code, preparing PRs, shipping releases, or
  when the user asks for production-grade, corporate-buyable, or hospital-ready
  software quality.
---

# Production Engineering (Buyable Software Bar)

Target: software a hospital, clinic chain, or insurer can procure — not a demo.

Read `docs/DOC_MAP.md` and `docs/00-engineering-handbook.md` first. Canonical Done checklist: `docs/12-definition-of-done.md`.

## Definition of done (every feature)

Align with `docs/12-definition-of-done.md`. Short form:

1. **Contract** — OpenAPI updated with the API change (`docs/04-api-guidelines.md`)
2. **AuthZ** — role + ownership; UUID ids only (`docs/06-security.md`)
3. **Validation** — Pydantic/Zod; reject unknown fields
4. **Errors** — Kira envelope only; no stack traces to clients
5. **Tests** — happy + auth fail + validation fail; golden math if angles change (`docs/05-testing-strategy.md`)
6. **Logs/audit** — no PII; sensitive reads audited
7. **i18n** — no hardcoded strings; patient `rw` where applicable
8. **Offline/low-bandwidth** — mobile degrades safely; paginated lists
9. **Secrets** — none committed; new vars in `docs/09-deployment.md`
10. **Docs** — update owner handbook chapter only
11. **CI** — green when pipeline exists (`docs/08-ci-cd.md`)
12. **Monitoring** — know how breakage is detected (`docs/10-monitoring.md`)

## Anti-patterns (reject in review)

- Business logic in routers or UI components
- Catch-all `utils.py` / `helpers.ts`
- Raw video upload or server-side frame storage
- Django/Tortoise packages in a FastAPI backend
- RFC 7807 or ad-hoc error shapes
- Silent `except:` swallowing clinical failures
- "TODO: add auth later" on clinical endpoints
- Disabling tests or bypassing CI (`docs/11-ai-development-policy.md`)

## PR checklist

Use `docs/templates/pull-request.md` and `docs/07-git-workflow.md` review list.

## Related skills

- Backend: `.cursor/skills/backend/SKILL.md`
- Doctor UI: `.cursor/skills/ui-dashboard/SKILL.md`
- Patient app: `.cursor/skills/mobile/SKILL.md`
- Exercises: `.cursor/skills/clinical-exercise/SKILL.md`
