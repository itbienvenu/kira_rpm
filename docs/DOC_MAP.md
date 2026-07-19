# Kira RPM Documentation Map

Single source of truth for **document ownership** and conflict resolution.

**Handbook entry point:** [00-engineering-handbook.md](00-engineering-handbook.md)

---

## Precedence (highest wins)

1. `.cursor/rules/kira-rpm.mdc` — stack locks, clinical/privacy hard rules
2. `.cursor/rules/backend.mdc` — FastAPI implementation rules (backend files)
3. [00-engineering-handbook.md](00-engineering-handbook.md) index + numbered chapters below
4. Domain appendices: [data-model.md](data-model.md), [pose-library.md](pose-library.md)
5. `.cursor/skills/*/SKILL.md` — task playbooks (must not contradict handbook)

Legacy root files (`ARCHITECTURE.md`, `API_GUIDELINES.md`, `SECURITY.md`) are redirects only.

---

## Engineering handbook (canonical)

| Topic | Owner file |
| :--- | :--- |
| Handbook index / SDLC map | [00-engineering-handbook.md](00-engineering-handbook.md) |
| Planning, requirements, culture | [01-engineering-principles.md](01-engineering-principles.md) |
| Architecture & patterns | [02-architecture.md](02-architecture.md) |
| Coding standards | [03-coding-standards.md](03-coding-standards.md) |
| REST / envelopes / OpenAPI | [04-api-guidelines.md](04-api-guidelines.md) |
| Testing strategy | [05-testing-strategy.md](05-testing-strategy.md) |
| Security & compliance | [06-security.md](06-security.md) |
| Git / PR / review | [07-git-workflow.md](07-git-workflow.md) |
| CI/CD | [08-ci-cd.md](08-ci-cd.md) |
| Deployment & secrets | [09-deployment.md](09-deployment.md) |
| Monitoring & incidents | [10-monitoring.md](10-monitoring.md) |
| AI development policy | [11-ai-development-policy.md](11-ai-development-policy.md) |
| Definition of Ready / Done | [12-definition-of-done.md](12-definition-of-done.md) |
| ADRs | [adr/](adr/) |
| PR / incident templates | [templates/](templates/) |

## Domain appendices

| Topic | Owner file |
| :--- | :--- |
| Entities & offline sync | [data-model.md](data-model.md) |
| Exercise JSON schema | [pose-library.md](pose-library.md) |
| Mock fixtures & AI validation schemas | [13-mock-data-and-ai-validation.md](13-mock-data-and-ai-validation.md), `fixtures/`, `schemas/` |
| How to run monorepo | [../README.md](../README.md) |

## Agent skills

| Skill | Path |
| :--- | :--- |
| Production engineering | `.cursor/skills/production-engineering/SKILL.md` |
| Backend | `.cursor/skills/backend/SKILL.md` |
| UI dashboard | `.cursor/skills/ui-dashboard/SKILL.md` |
| Mobile | `.cursor/skills/mobile/SKILL.md` |
| Clinical exercise | `.cursor/skills/clinical-exercise/SKILL.md` |

---

## Locked decisions

| Decision | Locked value |
| :--- | :--- |
| Python | **3.11+** (3.13 fine locally) |
| ORM | **SQLAlchemy 2.0 only** |
| Auth | **FastAPI JWT** |
| Error body | Kira envelope — not RFC 7807 |
| Backend files | `snake_case.py`; classes `PascalCase` |
| HTTP I/O | **async**; sync OK for pure math |
| Pagination | **offset** default |
| Roles | PATIENT, DOCTOR, ADMIN |
| Patient i18n | Kinyarwanda primary |
| Dashboard i18n | English + French; rw scaffolded |
| Emojis | Never in code, comments, or docs |

---

## Agent workflow

1. Read this map + `.cursor/rules/kira-rpm.mdc`
2. Open [00-engineering-handbook.md](00-engineering-handbook.md) and the chapter for the task
3. Load matching `.cursor/skills/` playbook (+ production-engineering for shippable work)
4. Meet [12-definition-of-done.md](12-definition-of-done.md)
5. Never invent parallel error formats, ORMs, or `utils.py` dumping grounds
