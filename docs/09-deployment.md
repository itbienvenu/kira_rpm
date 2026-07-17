# 09 — Deployment

**Owner of:** environments, secrets, deploy strategies, migrations, rollback.  
**Pipeline:** [08-ci-cd.md](08-ci-cd.md). **Runtime signals:** [10-monitoring.md](10-monitoring.md).  
**Precedence:** [DOC_MAP.md](DOC_MAP.md).

---

## 1. Environments

| Env | Purpose |
| :--- | :--- |
| `local` | Developer machines |
| `staging` | Integration / clinician UAT |
| `production` | Live patients |

Prefer data residency compatible with NCSA / Rwanda hosting guidance ([06-security.md](06-security.md)).

---

## 2. Required environment variables (backend)

Never commit values.

| Variable | Purpose |
| :--- | :--- |
| `DATABASE_URL` | PostgreSQL SQLAlchemy URL |
| `JWT_SECRET_KEY` | Sign access/refresh tokens |
| `JWT_ACCESS_MINUTES` | Access TTL (15–30) |
| `JWT_REFRESH_DAYS` | Refresh TTL (e.g. 7) |
| `CORS_ORIGINS` | Allowed web origins |
| `LOG_LEVEL` | e.g. INFO |
| `MOMO_API_KEY` | Future payments (optional) |
| `MOMO_API_SECRET` | Future payments (optional) |

Clients use public API base URL only — never JWT secrets in mobile/web bundles.

---

## 3. Secrets

- Local: `.env` (gitignored)
- Staging/production: secret manager (Doppler, DO secrets, etc.)
- Rotate `JWT_SECRET_KEY` carefully (invalidates sessions)

---

## 4. Deployment strategies (target)

| Strategy | When |
| :--- | :--- |
| Rolling update | Default for API |
| Blue/green or canary | Higher-risk releases |
| Feature flags | Incomplete clinical UX must not expose half-broken paths |

Always have a **rollback plan** (previous image + migration forward-fix notes).

---

## 5. Release steps

1. Migrations applied (backup first in production)
2. Deploy API; confirm health/ready
3. Deploy dashboard assets
4. Mobile via store/internal track; keep `/api/v1` backward compatible
5. Confirm OpenAPI `/docs` matches release
6. Confirm TLS 1.3 and rate limits
7. Smoke tests; watch error rate ([10-monitoring.md](10-monitoring.md))

---

## 6. Database

- Migrations versioned with code
- Prefer expand/contract for breaking schema changes
- Backup before production migrate
- Document irreversible steps in the PR

---

## 7. Health checks

- Liveness / readiness endpoints on API
- Post-deploy smoke: auth + one clinical read/write path on staging
