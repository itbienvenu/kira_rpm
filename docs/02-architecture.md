# 02 — Architecture

Structural integrity, design patterns, and architectural philosophy for Kira RPM. Priorities: domain-driven naming, edge AI, clinical accuracy, and resilience.

**Owner of:** service domains, PostgreSQL rationale, design patterns, SOLID/KISS/DRY/YAGNI, anti-`utils` rule, design deliverables.  
**Not owner of:** HTTP envelopes ([04-api-guidelines.md](04-api-guidelines.md)), naming tables ([03-coding-standards.md](03-coding-standards.md)).  
**Precedence:** [DOC_MAP.md](DOC_MAP.md). **Decisions:** [adr/](adr/).

---

## 1. High-level architecture

Decoupled client-server with edge AI:

- **Patient client (mobile):** Real-time pose estimation and joint math on device.
- **Clinical client (web):** Recovery trends and patient assignments.
- **Backend (API):** Clinical validation, persistence, predictive analytics.
- **Database (PostgreSQL 16):** Medical records and motion time-series.

Monorepo layout: `backend/`, `mobile/`, `dashboard/` (see `README.md`).

---

## 2. Service boundaries (domains)

1. **Identity** — users, roles (PATIENT / DOCTOR / ADMIN), authentication.
2. **Exercise** — PoseLibrary, protocols, thresholds, compensation rules.
3. **Monitoring** — session ingestion (angles, reps, duration, confidence).
4. **Analytics** — recovery velocity, plateau detection.
5. **Notification** — doctor alerts; patient SMS/push reminders.

---

## 3. Database: PostgreSQL 16

- Relational integrity between patients, doctors, and sessions.
- JSONB for flexible compensation rules inside protocols.
- Suitable for daily max-angle and session time-series storage.

Entity details: [data-model.md](data-model.md).

### Design deliverables (before large features)

- Architecture / sequence diagrams as needed
- ER updates in data-model
- OpenAPI for new endpoints
- ADR when the decision is hard to reverse

---

## 4. Domain-driven naming

Avoid generic `utils` / `helpers`. Names must communicate clinical intent.

| Avoid | Prefer (module file is snake_case) |
| :--- | :--- |
| `math_utils.py` | `joint_angle_calculator.py` (`JointAngleCalculator`) |
| `pose_helper.py` | `clinical_constraint_engine.py` |
| `user_logic.py` | `patient_enrollment_service.py` |
| `data_processor.py` | `recovery_trend_analyzer.py` |
| `send_notif()` | `dispatch_clinical_alert()` |

**Python files:** `snake_case.py`. **Classes inside:** `PascalCase`.

---

## 5. Design patterns

Use patterns only when they solve a Kira problem:

- **Repository** — hide SQL/SQLAlchemy behind repositories so services stay clinical.
- **Strategy** — exercise validation (`SquatValidationStrategy` vs `ShoulderExtensionStrategy`).
- **Observer** — on session save, alert service reacts to high pain / poor ROM.
- **Factory** — build `ExerciseProtocol` from injury type (e.g. stroke vs post-op).

---

## 6. Dependency injection

Never construct infrastructure inside business logic. Use FastAPI `Depends`.

```python
@router.get("/progress")
async def get_progress(
    patient_id: UUID,
    analyzer: RecoveryTrendAnalyzer = Depends(get_analyzer),
):
    return await analyzer.get_velocity(patient_id)
```

---

## 7. SOLID in Kira RPM

| Principle | Meaning here |
| :--- | :--- |
| S | `JointAngleCalculator` only computes angles; it does not persist. |
| O | Add a neck-rehab strategy without rewriting the camera engine. |
| L | Any `ExerciseProtocol` works with the same session uploader. |
| I | Patient app must not depend on doctor-analytics interfaces. |
| D | Clinical services depend on analytics abstractions, not ad-hoc scripts. |

---

## 8. KISS, DRY, YAGNI

- **KISS:** Readable joint math (`elbow_coordinate`, not `e1`).
- **DRY:** Shared angle math lives in one biomechanics module.
- **YAGNI:** No patient social network or chatbot until RPM core is solid.

### Layering rules (never violate)

```text
Router → Service → Repository → Database
```

Forbidden: Repository → Router, Database → Router, Router → Database (skipping service).

### Implementation rule for AI agents

If a task needs a shared function, create a domain-specific module/service. Do not create or grow a catch-all `utils.py`. Every class should have one clinical responsibility.
