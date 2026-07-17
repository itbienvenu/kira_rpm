# 08 — CI/CD

**Owner of:** pipeline stages, fail-fast gates, artifact/deploy promotion.  
**Precedence:** [DOC_MAP.md](DOC_MAP.md). Environments and secrets: [09-deployment.md](09-deployment.md).

---

## 1. Pipeline (target)

```text
Push / PR
  → Install
  → Lint
  → Type check
  → Unit tests
  → Integration tests
  → Coverage gate
  → Security scan (deps / SAST)
  → Build (API image / web assets)
  → Push artifacts
  → Deploy staging
  → Smoke tests
  → Manual approval (production)
  → Deploy production
```

Mobile store submission may be a separate tracked pipeline.

---

## 2. Fail immediately if

- Linter fails (`ruff`, `eslint`)
- Type check fails
- Any required test fails
- Coverage below [05-testing-strategy.md](05-testing-strategy.md) minimum
- Secret detected in diff
- High/critical dependency vulnerability policy violated (once scanner configured)
- OpenAPI drift check fails (when configured)

No `--no-verify` in shared workflow. No merging with red CI.

---

## 3. PR vs main

| Event | Runs |
| :--- | :--- |
| Pull request | Lint, types, unit, integration (ephemeral DB), coverage, basic security scan |
| Merge to `main` | Full build + deploy staging + smoke |
| Release / approve | Production deploy + post-deploy health check |

---

## 4. Branch protection (target)

- Require PR reviews (min 1 human for production paths)
- Require green CI
- Disallow force-push to `main`
- AI-generated PRs follow the same gates ([11-ai-development-policy.md](11-ai-development-policy.md))

---

## 5. Artifacts

- Backend: container image tagged with git SHA
- Dashboard: static build artifact
- Never bake secrets into images; inject at runtime

---

## 6. Until CI is wired

Local pre-push expectation remains: lint + tests for touched packages ([07-git-workflow.md](07-git-workflow.md)). Document real workflow files under `.github/workflows/` (or equivalent) when added; update this chapter with exact job names.
