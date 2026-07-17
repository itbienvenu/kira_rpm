# 07 — Git Workflow

**Owner of:** branches, commits, PR rules, code review checklist.  
**CI gates:** [08-ci-cd.md](08-ci-cd.md). **Done:** [12-definition-of-done.md](12-definition-of-done.md).  
**Precedence:** [DOC_MAP.md](DOC_MAP.md).

---

## 1. Branch model

```text
main          ← production-ready
  ↑
develop       ← integration (optional until team grows)
  ↑
feature/* | bugfix/* | hotfix/* | release/* | chore/*
```

| Prefix | Use |
| :--- | :--- |
| `feature/` | New capability |
| `bugfix/` | Defect fix |
| `hotfix/` | Urgent production fix |
| `release/` | Release hardening (e.g. `release/v1.4`) |
| `chore/` | Tooling, docs, deps |

Examples: `feature/session-upload`, `bugfix/angle-flip`, `hotfix/auth-blacklist`.

---

## 2. Development flow (every feature)

```text
Issue → Branch → Implement → Unit tests → Lint → Static analysis
  → Commit → Push → Pull Request → Review → CI green → Merge
```

---

## 3. Commits (Conventional Commits)

```text
feat:     new user-facing capability
fix:      bug fix
refactor: behavior-preserving restructure
docs:     documentation only
test:     tests only
ci:       pipeline
perf:     performance
build:    build system / deps
chore:    maintenance
```

Examples:

- `feat: add knee flexion angle calculation`
- `fix: reject outlier joint jumps`
- `test: golden case for 90 degree triangle`

---

## 4. Pull request rules

Every PR must include (see [templates/pull-request.md](templates/pull-request.md)):

- Summary and issue reference
- Testing evidence
- Screenshots if UI
- Security considerations
- Breaking changes (or “none”)
- OpenAPI/docs updates when relevant

Prefer small, reviewable diffs. No secrets. API + Swagger in the same PR.

---

## 5. Code review checklist

- [ ] Readable; names match domain language
- [ ] SOLID / layering respected (no DB in router)
- [ ] No duplicated logic / no `utils` dump growth
- [ ] Tests written and meaningful
- [ ] Error handling uses Kira envelope
- [ ] Logging without PII
- [ ] Security: authz, validation, no IDOR
- [ ] Performance acceptable for low bandwidth
- [ ] Documentation updated in owner file

Human review required before merge ([11-ai-development-policy.md](11-ai-development-policy.md)).

---

## 6. Required checks (local + CI target)

- `ruff` (Python), `eslint` + typecheck (TS)
- Backend tests including joint-angle golden tests
- Coverage gate when configured ([05-testing-strategy.md](05-testing-strategy.md))
