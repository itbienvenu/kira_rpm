---
name: backend
description: >-
  Builds production FastAPI backend for Kira RPM — routers, services,
  repositories, SQLAlchemy 2.0, JWT/RBAC, clinical validation, OpenAPI, and
  tests. Use when editing backend/, APIs, sessions, auth, analytics, migrations,
  or Python server code.
---

# Backend Skill (FastAPI)

Production API for medical RPM. Stack locks: `.cursor/rules/kira-rpm.mdc` and `.cursor/rules/backend.mdc`.

## Before coding

1. Read `docs/DOC_MAP.md`, `docs/04-api-guidelines.md`, `docs/06-security.md`, `docs/data-model.md`
2. Define or update OpenAPI schemas first for new endpoints
3. Identify domain: Identity | Exercise | Monitoring | Analytics | Notification (`docs/02-architecture.md`)

## Layering (mandatory)

```text
router (HTTP + Depends) → service (business/clinical) → repository (SQLAlchemy)
```

- Routers: parse, auth, call service, map to envelope — **no** SQL or clinical rules
- Services: raise `KiraBaseException` subclasses; orchestrate math/analytics
- Repositories: queries only; no HTTP concepts
- Modules: `snake_case.py`; classes: `PascalCase`; no `utils.py` dumps

## Endpoint template

```python
@router.post("/sessions", status_code=201)
async def create_session(
    body: SessionCreate,
    current_user: User = Depends(get_current_user),
    service: SessionService = Depends(get_session_service),
):
    data = await service.create(body, actor=current_user)
    return {
        "success": True,
        "data": data,
        "metadata": {"timestamp": utc_now_iso()},
    }
```

Every non-public route: JWT + RBAC (PATIENT / DOCTOR / ADMIN) + ownership.

## Clinical and data rules

- Accept landmarks/angles only — never video/images
- Validate coordinate bounds and reject angle outliers (`docs/06-security.md`)
- Persist `confidence_score` / summary metrics per `docs/data-model.md`
- Idempotent session upload when `client_generated_id` present

## Errors and logging

- Client body: Kira envelope only (not RFC 7807)
- Log `error_code` + safe details; never names/phones/raw landmarks dumps
- Audit doctor access to patient records

## Tests (minimum per feature)

| Type | Cover |
| :--- | :--- |
| Unit | Service rules; joint math golden cases |
| API | 201/200, 401, 403, 404, 422/400 |
| AuthZ | Wrong role and cross-patient access denied |

Run with project test command once scaffolded (`uv run pytest` target).

## Definition of done

Use `.cursor/skills/production-engineering/SKILL.md` checklist, plus:

- Swagger descriptions include clinical purpose
- Pagination on list endpoints (`limit`/`offset`)
- Rate-limit-aware design for auth routes
- Migration added if schema changed
