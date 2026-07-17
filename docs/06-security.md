# 06 — Security

Security architecture and defensive programming for medical rehabilitation data under Rwanda Data Protection Law (N° 058/2021).

**Owner of:** JWT lifecycle, RBAC, encryption, audit retention, rate-limit numbers, compliance checklist, defensive input rules, PR security gate.  
**Not owner of:** HTTP error JSON shape ([04-api-guidelines.md](04-api-guidelines.md)).  
**Precedence:** [DOC_MAP.md](DOC_MAP.md).

---

## 1. Authentication and authorization

### 1.1 Stateless JWT (FastAPI)

Use FastAPI-native JWT (OAuth2 password flow + refresh). Do **not** use Django or `djangorestframework-simplejwt`.

- **Access tokens:** 15–30 minutes.
- **Refresh tokens:** up to 7 days; `HttpOnly` secure cookies on web; encrypted storage on mobile.
- **Revocation:** token blacklist for logout and account freeze.

### 1.2 RBAC

Every protected endpoint checks role and ownership.

| Role | Capabilities |
| :--- | :--- |
| PATIENT | Read/write own sessions and assigned exercises only |
| DOCTOR | Read assigned patients; cannot edit system-wide exercise protocols |
| ADMIN | Config, audit review, clinic management; raw joint data only when needed and anonymized |

---

## 2. Security by design

### 2.1 Medical privacy (no-video rule)

- Pose estimation runs on the device.
- Never transmit or store raw video/images. Landmarks and angles only.
- Separate PII (name, phone) from clinical performance data where practical.

### 2.2 Input validation

- Validate normalized landmark coordinates in expected bounds (typically 0.0–1.0 for x/y as used by the pipeline).
- Enforce schemas with Pydantic (API) and Zod (frontend). Reject unexpected fields.
- Sanitize doctor notes and free text (`nh3` or `bleach`) to reduce XSS risk.

### 2.3 Rate limiting

- Login: **5 attempts per 15 minutes per IP**.
- General/clinical API: **100 requests per minute per user**.
- API layer returns `429` (see `API_GUIDELINES.md`).

### 2.4 Audit logging

Immutable audit records for sensitive actions:

- `who` (user id)
- `what` (action)
- `when` (timestamp)
- `ip_address`

Retain audit logs at least **2 years** for medical/regulatory expectations. Application logs must not contain PII.

---

## 3. Infrastructure and encryption

- **In transit:** TLS 1.3 (HTTPS).
- **At rest:** AES-256 for sensitive columns (e.g. phone numbers).
- **Secrets:** never hardcode keys. Use `.env` locally (via `uv`/dotenv) and a secret manager in production. See [09-deployment.md](09-deployment.md).

---

## 4. Defensive programming

### 4.1 Invalid / noisy AI inputs

Reject physically impossible jumps (e.g. angle 10° to 170° in 1 ms) as outliers.

### 4.2 Availability

- DB transient failures: retry with exponential backoff for non-critical writes.
- Mobile: assume 2G/3G; queue sessions in local SQLite and sync when online ([data-model.md](data-model.md) offline notes).

### 4.3 Unauthorized actions

- UUIDs in URLs, never sequential integer IDs.
- Every read/write verifies requester ownership or doctor assignment.

---

## 5. Compliance checklist (Law N° 058/2021)

1. **Consent** — mandatory informed-consent screen: joint data collected, not video.
2. **Erasure** — account deletion purges PII; anonymized clinical aggregates may remain for research if consented.
3. **Localization** — prefer hosting in Rwanda or NCSA-approved regions when possible.

---

## 6. PR security gate (every change)

Verify before merge:

- Authentication and authorization (RBAC + ownership)
- Input validation / schema enforcement
- SQL injection resistance (ORM parameterized; no raw SQL unless approved)
- XSS / CSRF protections where relevant
- Secrets not committed; encryption for sensitive columns as required
- Rate limiting respected on auth and clinical write paths
- Audit logging for sensitive reads/writes
- OWASP Top 10 awareness for the change surface
- Dependency scanning clean per CI policy ([08-ci-cd.md](08-ci-cd.md))

See also ADR [0001-edge-ai-no-video](adr/0001-edge-ai-no-video.md).
