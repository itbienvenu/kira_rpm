# 11 — AI Development Policy

**Owner of:** allowed/forbidden AI usage, review requirements, agent rules/skills usage.  
**Precedence:** [DOC_MAP.md](DOC_MAP.md).

---

## 1. Principle

AI is an accelerator. **Humans own architecture, security, clinical correctness, and production merges.**

Every AI-generated change that reaches `main` must be reviewed by a developer who understands the domain impact.

---

## 2. Allowed

- Generate boilerplate (routers, schemas, components) within handbook patterns
- Generate and improve tests (including golden angle cases)
- Explain code and propose refactors
- Draft documentation and ADRs for human edit
- Suggest migrations aligned with `data-model.md`
- Use project skills under `.cursor/skills/` and rules under `.cursor/rules/`

---

## 3. Not allowed

- Merge to `main` without human review
- Disable, skip, or weaken tests to get green CI
- Ignore security warnings, secret scans, or auth gaps
- Bypass or “fix locally” around CI / branch protection
- Commit secrets, `.env` values, or production credentials
- Violate architecture (SQL in routers, video upload, ad-hoc error formats)
- Invent parallel stacks (Django ORM, Tortoise, RFC 7807, MUI/Bootstrap on dashboard)
- Ship clinical threshold changes without pose-library checklist + tests

---

## 4. Required agent workflow

1. Read [DOC_MAP.md](DOC_MAP.md) and `.cursor/rules/kira-rpm.mdc`
2. Load matching skill + [production-engineering](../.cursor/skills/production-engineering/SKILL.md)
3. Follow OpenAPI-first for API work
4. Meet [12-definition-of-done.md](12-definition-of-done.md) before claiming done
5. Prefer stricter privacy/security on conflict

---

## 5. Review focus for AI diffs

Reviewers specifically check:

- AuthZ / ownership on every new endpoint or query
- No PII in logs; no video path introduced
- Error envelope unchanged
- Tests assert behavior, not only mocks
- Docs updated in the **owner** file only

---

## 6. Attribution

Do not require AI watermarks in code. Do require clear PR description of intent, risk, and test evidence ([templates/pull-request.md](templates/pull-request.md)).
