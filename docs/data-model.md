# Kira RPM Data Model

Logical entities and relationships for the platform. Physical migrations live in `backend/` once the app is scaffolded.

**Owner of:** core entities, relationships, landmark/session payload shapes, offline sync notes.  
**Precedence:** `docs/DOC_MAP.md`.

---

## 1. Core entities

| Entity | Purpose | Key fields (logical) |
| :--- | :--- | :--- |
| User | Auth identity | `id` (UUID), `email`/`phone`, `role`, `password_hash`, `is_active` |
| PatientProfile | Clinical patient | `user_id`, demographics, consent flags, assigned `doctor_id` |
| DoctorProfile | Clinician | `user_id`, clinic, specialty |
| Exercise | Catalog entry | `code`, name, links to pose-library definition |
| ExerciseAssignment | Doctor → patient plan | `patient_id`, `exercise_id`, targets, schedule |
| Session | One home workout | `patient_id`, `exercise_id`, started/ended, summary metrics |
| SessionSample | Optional dense samples | `session_id`, timestamp, angles snapshot, confidence |
| Alert | Clinical flag | `patient_id`, `severity`, `reason_code`, acknowledged |
| AuditEvent | Compliance trail | actor, action, resource, ip, timestamp |
| Payment (future) | MoMo sachet | `patient_id`, amount_rwf, provider ref, status |

PII (name, phone) should be separable from high-volume joint metrics where practical ([06-security.md](06-security.md)).

---

## 2. Relationships

```text
User 1──1 PatientProfile
User 1──1 DoctorProfile
DoctorProfile 1──* PatientProfile          (assignment)
PatientProfile 1──* ExerciseAssignment
Exercise 1──* ExerciseAssignment
PatientProfile 1──* Session
Exercise 1──* Session
Session 1──* SessionSample                 (optional)
PatientProfile 1──* Alert
User 1──* AuditEvent
```

---

## 3. Session upload payload (API → Monitoring domain)

Mobile sends **landmarks/angles**, never video.

```json
{
  "exercise_code": "knee_flexion_seated",
  "started_at": "2026-07-17T08:00:00Z",
  "ended_at": "2026-07-17T08:12:00Z",
  "reps_completed": 12,
  "max_angle_deg": 118.4,
  "min_angle_deg": 42.1,
  "avg_confidence": 0.87,
  "compensation_events": [
    { "rule": "trunk_lean", "count": 2 }
  ],
  "landmarks_summary": {
    "primary_joint": "LEFT_KNEE",
    "samples": [
      {
        "t_ms": 1200,
        "angle_deg": 95.2,
        "confidence": 0.91
      }
    ]
  }
}
```

Exact field list must match OpenAPI once the endpoint exists. Bounds validation: [06-security.md](06-security.md).

---

## 4. Roles and ownership

- **PATIENT** — rows where `patient.user_id == requester`
- **DOCTOR** — patients with `assigned doctor_id == requester`
- **ADMIN** — clinic/config; clinical joint dumps only when anonymized and necessary

---

## 5. Offline sync (mobile)

1. Complete session on device → write local SQLite queue.
2. When online, POST sessions in chronological order.
3. Server assigns canonical `session.id`; client stores server id and clears queue entry.
4. Conflicts: server wins on already-accepted `client_generated_id` (idempotent upsert).
5. Never queue raw video frames.

---

## 6. Identifiers

All public IDs are UUIDs. Do not expose sequential integers in URLs or client contracts.
