---
name: mobile
description: >-
  Builds production React Native patient app for Kira RPM — on-device MediaPipe
  pose, Kinyarwanda feedback, offline session queue, privacy (no video upload),
  and low-bandwidth sync. Use when editing mobile/, camera exercise flows,
  landmarks, offline sync, or patient-facing UX.
---

# Mobile Skill (Patient App)

Home rehab under real Rwanda connectivity and privacy law. Edge AI only.

Stack: React Native CLI preferred; Zustand + React Query; on-device MediaPipe/ML Kit.

## Before coding

1. Read `docs/06-security.md` (no-video), `docs/data-model.md` (offline), `docs/pose-library.md`
2. Confirm session upload contract in OpenAPI
3. Patient copy: **Kinyarwanda first** (`rw.json` + audio)

## Hard rules

- Pose estimation **on device only**
- Never capture/upload/store raw video or images on server
- Transmit landmarks, angles, reps, confidence, compensation events only
- UUIDs for patient/session references

## Feature architecture

```text
Screen → hooks (pose / session / sync) → services → SQLite queue / API
```

- Keep camera + landmark math out of dumb UI components
- Angle helpers shared and tested; MediaPipe landmark names only
- Exercise thresholds from pose library version — no magic numbers in JSX

## Offline and low bandwidth

1. On session end → write SQLite queue with `client_generated_id`
2. Sync FIFO when online; idempotent upsert on server
3. Show clear sync status (pending / synced / failed) in Kinyarwanda
4. Compress API usage; respect catalog `ETag`/version for pose library
5. Assume 2G/3G: small payloads, retries with backoff

## Clinical UX

| Moment | Behavior |
| :--- | :--- |
| Framing | Guide user into camera frame (voice + text) |
| Form error | Kinyarwanda voice from pose library feedback keys |
| Low confidence | Warn; do not silently count bad reps |
| Crash risk | try/catch around camera/AI pipeline |

Audio files named by intent (`feedback_too_slow.mp3`).

## Privacy UX

- Informed consent before first data collection (joint data, not video)
- Account deletion path must be reachable (wire to API when exists)

## Tests

- Unit tests for angle/compensation helpers
- Queue persistence: enqueue → mock online → cleared after success
- Golden angle cases if math changes

## Definition of done

`.cursor/skills/production-engineering/SKILL.md` plus:

- Works offline for a full session
- No video bytes in network layer
- Feedback strings/audio present for rw
