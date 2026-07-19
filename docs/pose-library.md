# Pose Library Schema

Exercises are defined in a centralized catalog (e.g. `backend/data/pose_library.json` or shared package). Agents must not invent ad-hoc threshold constants in UI code.

**Owner of:** exercise JSON schema, required validation fields, Kinyarwanda feedback keys.  
**Precedence:** `docs/DOC_MAP.md`.

---

## 1. File location (target)

| Role | Path |
| :--- | :--- |
| **Mock catalog (use now)** | `fixtures/pose_library.mock.json` |
| **JSON Schema** | `schemas/pose_library.schema.json` |
| **Production catalog (later)** | `backend/data/pose_library.json` |
| **AI frame validation** | `schemas/ai_pose_frame.schema.json` + `fixtures/ai_pose_frame.*.json` |

See [13-mock-data-and-ai-validation.md](13-mock-data-and-ai-validation.md).

Optional mobile mirror for offline — must stay versioned with the backend/catalog file.
---

## 2. Root shape

```json
{
  "version": "1.0.0",
  "exercises": []
}
```

Bump `version` whenever thresholds or required landmarks change so clients can invalidate cache (`ETag` / version check).

---

## 3. Exercise object (required fields)

| Field | Type | Description |
| :--- | :--- | :--- |
| `code` | string | Stable id (`knee_flexion_seated`) |
| `name` | object | `{ "en", "fr", "rw" }` |
| `primary_joint` | string | MediaPipe landmark name |
| `vertex` / `point_a` / `point_b` | string | Landmarks for angle (vertex in middle) |
| `min_angle_deg` | number | Protocol minimum |
| `max_angle_deg` | number | Protocol maximum |
| `target_reps` | number | Default prescription |
| `stabilization_rules` | array | Compensation / cheating checks |
| `feedback` | object | Intent → localized strings + audio keys |

### Example

```json
{
  "code": "knee_flexion_seated",
  "name": {
    "en": "Seated knee flexion",
    "fr": "Flexion du genou assis",
    "rw": "Kugonda urukwi utuye"
  },
  "primary_joint": "LEFT_KNEE",
  "vertex": "LEFT_KNEE",
  "point_a": "LEFT_HIP",
  "point_b": "LEFT_ANKLE",
  "min_angle_deg": 40,
  "max_angle_deg": 160,
  "target_reps": 10,
  "stabilization_rules": [
    {
      "id": "trunk_lean",
      "joints": ["LEFT_SHOULDER", "RIGHT_SHOULDER", "LEFT_HIP", "RIGHT_HIP"],
      "max_tilt_deg": 15,
      "severity": "medium"
    }
  ],
  "feedback": {
    "too_slow": {
      "rw": "Ongera umuvuduko gato",
      "audio": "feedback_too_slow.mp3"
    },
    "too_fast": {
      "rw": "Genda buhoro",
      "audio": "feedback_too_fast.mp3"
    },
    "incorrect_form": {
      "rw": "Kongera ugerageze neza",
      "audio": "feedback_incorrect_form.mp3"
    }
  }
}
```

---

## 4. Medical validation checklist (mandatory for new exercises)

Before merge, every new exercise must include:

1. Primary joint id (MediaPipe name)
2. Min/max angle thresholds
3. At least one stabilization/compensation rule
4. Kinyarwanda strings for too slow, too fast, and incorrect form (plus audio filenames)
5. Golden-angle unit test if new geometry helpers are introduced

---

## 5. Runtime rules

- Mobile loads catalog by version; if server version differs, refresh before session.
- Heuristic engine uses library thresholds — do not hardcode magic numbers in components.
- Backend may re-validate submitted max/min angles against the same library version recorded on the session.
