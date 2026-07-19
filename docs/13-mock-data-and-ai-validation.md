# 13 — Mock Data and AI Response Validation

**Owner of:** fixture locations, JSON Schemas that gate AI/session payloads.  
**Related:** [pose-library.md](pose-library.md), [05-testing-strategy.md](05-testing-strategy.md), [06-security.md](06-security.md).  
**Precedence:** [DOC_MAP.md](DOC_MAP.md).

---

## 1. Problem this solves

During development the camera AI (MediaPipe) and heuristic layer must produce **structured** outputs. Without a contract, the app cannot tell garbage from a usable frame.

We use:

1. **Mock fixtures** — realistic sample data so UI/backend logic can run without a patient on camera  
2. **JSON Schemas** — reject malformed AI/session/catalog payloads  
3. **Clinical rules** (in code later) — reject schema-valid but physically impossible frames  

---

## 2. Where to find the files

| Need | Path |
| :--- | :--- |
| Mock exercise catalog | `fixtures/pose_library.mock.json` |
| Valid AI frame example | `fixtures/ai_pose_frame.valid.json` |
| Invalid AI cases (must fail) | `fixtures/ai_pose_frame.invalid.json` |
| Valid session upload | `fixtures/session_upload.valid.json` |
| Catalog schema | `schemas/pose_library.schema.json` |
| AI frame schema | `schemas/ai_pose_frame.schema.json` |
| Session upload schema | `schemas/session_upload.schema.json` |
| Fixture guide | `fixtures/README.md` |

Production catalog target (after clinician sign-off): `backend/data/pose_library.json`.

---

## 3. Validation pipeline (runtime target)

```text
MediaPipe frame
    → map to ai_pose_frame shape
    → validate vs ai_pose_frame.schema.json
    → clinical checks (confidence, outlier jump, required joints for exercise)
    → if OK: update rep / feedback from pose_library
    → on session end: build session_upload → validate vs session_upload.schema.json
    → POST /api/v1/sessions
```

Anything that fails schema → do not count as clinical truth; show recovery feedback (e.g. framing).

---

## 4. What “real response” means here

| Check | Meaning |
| :--- | :--- |
| Schema pass | Shape, types, bounds (x/y in 0–1, angle 0–180) |
| Clinical pass | Enough visibility/confidence; no impossible jumps; exercise joints present |
| Protocol pass | Angles/reps interpreted against `pose_library` version |

Mock data is labeled `DRAFT_MOCK_NOT_CLINICALLY_VALIDATED`. Replace with clinician-approved values before calling it production protocol.

---

## 5. Tests expected later

- Valid fixture → schema accept  
- Each invalid case in `ai_pose_frame.invalid.json` → reject as expected  
- Golden angle tests still required for math helpers ([05-testing-strategy.md](05-testing-strategy.md))
