# 05 — Testing Strategy

**Owner of:** test pyramid, coverage targets, required test types, clinical golden tests.  
**Precedence:** [DOC_MAP.md](DOC_MAP.md).

---

## 1. Testing pyramid

```text
              E2E (few, critical journeys)
         Integration (DB, auth, APIs)
    Unit Unit Unit Unit Unit (fast, majority)
```

Prefer many fast unit tests for joint math and services; fewer E2E for consent → session → doctor view.

---

## 2. Required levels

| Level | What | Examples |
| :--- | :--- | :--- |
| Unit | Pure business / clinical logic | `calculate_angle` golden cases; compensation rules; plateau >2% / 7-day |
| Integration | DB + repositories + services | Session persist; RBAC ownership queries |
| API | HTTP contract | 201 create session; 401/403; validation 400; envelope shape |
| E2E | Critical workflows | Login → assign exercise → sync session → ROM chart (when harness exists) |

Mobile: unit for math; queue enqueue/dequeue with mocked network.  
Dashboard: component tests for critical forms; one auth-gated navigation test when harness exists.

---

## 3. Coverage targets

| Metric | Minimum | Target |
| :--- | :--- | :--- |
| Backend overall (meaningful lines) | 80% | 90% |
| Joint / biomechanics modules | 95% | ~100% on pure functions |
| AuthZ paths for clinical resources | Explicit cases required | — |

Coverage is necessary but not sufficient — clinical edge cases matter more than gaming %.

CI fails below the agreed minimum once coverage tooling is wired ([08-ci-cd.md](08-ci-cd.md)).

---

## 4. Clinical golden tests (mandatory)

Any change to angle geometry or exercise thresholds must include:

- Known geometry (e.g. right triangle → 90°)
- Pass/fail fixture for the exercise thresholds
- Outlier rejection (impossible angle jump)

See [pose-library.md](pose-library.md) and `.cursor/skills/clinical-exercise/SKILL.md`.

---

## 5. What every feature PR must add

At minimum:

1. Happy path test
2. Auth failure (401) and/or forbidden (403) for protected resources
3. Validation / clinical rule failure (`error_code` asserted)
4. Golden math test if angles touched

---

## 6. What we do not skip

- Disabling tests to “make CI green”
- Testing only mocks with no assertion on clinical numbers
- Shipping OpenAPI-breaking changes without API tests

---

## 7. Tooling (target)

| Area | Tool |
| :--- | :--- |
| Backend | `pytest`, `httpx`/`TestClient`, coverage.py |
| Dashboard | Vitest + Testing Library |
| Mobile | Jest / RN testing library |
| E2E | Playwright or Maestro (choose when apps exist) |

Exact commands live in package/`pyproject` scripts once scaffolded.
