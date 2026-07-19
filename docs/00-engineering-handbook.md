# Kira RPM Engineering Handbook

This handbook is how engineering is practiced on **Kira RPM** — SDLC, standards, security, delivery, AI policy, and Definition of Done. It is written for a product hospitals and clinics can procure, not a demo.

**Start here.** Detail lives in numbered chapters. Ownership and conflict rules: [DOC_MAP.md](DOC_MAP.md).

---

## Handbook index

| # | Document | Purpose |
| :--- | :--- | :--- |
| 01 | [Engineering principles](01-engineering-principles.md) | Planning, requirements, culture |
| 02 | [Architecture](02-architecture.md) | Domains, patterns, SOLID |
| 03 | [Coding standards](03-coding-standards.md) | Naming, layers, logging, i18n |
| 04 | [API guidelines](04-api-guidelines.md) | REST, envelopes, OpenAPI |
| 05 | [Testing strategy](05-testing-strategy.md) | Pyramid, coverage, clinical tests |
| 06 | [Security](06-security.md) | Auth, privacy, compliance |
| 07 | [Git workflow](07-git-workflow.md) | Branches, commits, PRs |
| 08 | [CI/CD](08-ci-cd.md) | Pipeline gates |
| 09 | [Deployment](09-deployment.md) | Envs, secrets, release |
| 10 | [Monitoring](10-monitoring.md) | Metrics, logs, alerts, incidents |
| 11 | [AI development policy](11-ai-development-policy.md) | Allowed / forbidden AI use |
| 12 | [Definition of Done](12-definition-of-done.md) | Ready + Done checklists |
| — | [ADRs](adr/) | Architecture Decision Records |
| — | [Templates](templates/) | PR, incident |
| — | [Data model](data-model.md) | Entities (domain appendix) |
| — | [Pose library](pose-library.md) | Exercise schema (domain appendix) |
| 13 | [Mock data & AI validation](13-mock-data-and-ai-validation.md) | Fixtures + schemas for AI/session truth |

Agent playbooks: `.cursor/skills/`. Always-on constraints: `.cursor/rules/`.

---

## SDLC overview (phases)

```text
Planning → Requirements → Architecture → Development → Code Review
    → Testing → Security → CI/CD → Deployment → Monitoring → Maintenance
```

| Phase | Handbook home | Primary deliverables |
| :--- | :--- | :--- |
| 1. Planning | 01 | Vision, scope, risks, roadmap |
| 2. Requirements | 01 | User stories, acceptance criteria, NFRs |
| 3. Architecture & design | 02, 04, data-model, adr/ | Diagrams, OpenAPI, ERD, ADRs |
| 4. Development | 03, 07, skills | Feature branch + implementation |
| 5. Code review | 07, 12 | PR checklist |
| 6. Testing | 05 | Unit / integration / API / E2E |
| 7. Security | 06 | PR security gate, scans |
| 8. CI/CD | 08 | Automated pipeline |
| 9. Deployment | 09 | Staging → prod, rollback |
| 10. Monitoring | 10 | SLOs, alerts, incidents |
| 11. Maintenance | 01, 09, 10 | Patches, deps, refactors |

---

## Non-negotiable product constraints

- Edge AI only for vision; **no video** to the server
- Rwanda Law N° 058/2021; no PII in app logs
- API-first: OpenAPI before frontend
- Layered backend: Router → Service → Repository → DB
- Every shippable change meets [Definition of Done](12-definition-of-done.md)
