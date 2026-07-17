# 10 — Monitoring and Operations

**Owner of:** metrics, logging ops view, alerting, tracing, incident practice.  
**App log format details:** [03-coding-standards.md](03-coding-standards.md).  
**Audit/compliance logs:** [06-security.md](06-security.md).  
**Precedence:** [DOC_MAP.md](DOC_MAP.md).

---

## 1. What we monitor

| Area | Signals |
| :--- | :--- |
| Availability | API uptime, health/ready endpoints |
| Latency | p50/p95 for session upload and auth |
| Errors | 5xx rate, `error_code` top offenders |
| Resources | CPU, memory, disk |
| Data store | PostgreSQL connections, slow queries |
| Async (future) | Queue depth / lag if brokers added |
| Product | Session sync failures, low-confidence rate (aggregate, no PII) |

---

## 2. Logging

- Structured logs; rotating files / platform log drain
- Levels: INFO / WARNING / ERROR as in coding standards
- **Never** log names, phones, raw video, or full landmark dumps — use `patient_id` / `session_id`
- Correlate with request id when middleware exists

---

## 3. Tracing and metrics (target)

- Request tracing across API handlers (OpenTelemetry-compatible when introduced)
- Business metrics: sessions ingested/hour, alert volume, auth failures (rate-limit signal)

---

## 4. Alerts (minimum set)

| Alert | Condition (illustrative) |
| :--- | :--- |
| API down | Health check failing |
| Error spike | 5xx above baseline |
| Auth abuse | Login 429 / failure surge |
| DB saturation | Connection pool exhausted |
| Disk | Log volume critical |

Alerts must be actionable; page only on patient-impacting issues.

---

## 5. Feature requirement

New critical paths should answer:

1. How do we know it broke?
2. What log/metric shows it?
3. Who is alerted?

If none exist, add them before calling the feature done ([12-definition-of-done.md](12-definition-of-done.md)).

---

## 6. Incidents

Use [templates/incident.md](templates/incident.md):

1. Detect → mitigate → resolve
2. Preserve audit/evidence (no PII in public writeups)
3. Postmortem: root cause, blameless, follow-up issues

---

## 7. SLOs (initial targets — refine with data)

| Service | Availability | Latency note |
| :--- | :--- | :--- |
| API | 99.5% monthly (early) | Session upload p95 under agreed budget on staging hardware |
| Dashboard | Best-effort static host SLA | — |
| Mobile sync | Eventual; queue must not drop after ack | — |
