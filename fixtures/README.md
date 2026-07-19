# Fixtures — mock data for development and AI validation

This folder holds **mock runtime data** the apps and tests can use before live patients and before clinicians finalize protocols.

| Path | Purpose |
| :--- | :--- |
| `pose_library.mock.json` | Draft exercise catalog the app logic should load in dev |
| `ai_pose_frame.valid.json` | Example on-device AI landmark frame that **must pass** schema |
| `ai_pose_frame.invalid.json` | Examples that **must fail** schema / clinical checks |
| `session_upload.valid.json` | Example session payload mobile would POST |
| `../schemas/*.schema.json` | Contracts that validate AI + session + catalog shape |

## Two layers of “is this real?”

1. **Schema validation (structure)** — Does the payload match the contract? Wrong types, missing joints, angles out of 0–180 → reject.
2. **Clinical / physics checks (plausibility)** — Schema-valid but impossible (angle jump 10°→170° in 1 ms, confidence &lt; threshold while counting a rep) → reject in engine (`docs/06-security.md`).

Schemas alone do **not** prove medical correctness. Clinician-approved catalogs replace `.mock` files later.

## Promotion path

```text
fixtures/*.mock.json  (dev / tests)
        ↓ clinician review
backend/data/pose_library.json  (production catalog)
```

Never ship unlabeled mock thresholds as “hospital protocol” without review.
