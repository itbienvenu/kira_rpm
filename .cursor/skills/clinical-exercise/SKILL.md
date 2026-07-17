---
name: clinical-exercise
description: >-
  Adds or changes Kira RPM rehab exercises with pose_library schema, MediaPipe
  landmarks, angle thresholds, compensation rules, Kinyarwanda feedback, and
  golden math tests. Use when adding exercises, editing pose_library.json,
  joint math, ROM thresholds, or clinical validation strategies.
---

# Clinical Exercise Skill

Exercise changes are clinical product changes. Treat them like regulated content.

Canonical schema: `docs/pose-library.md`. Domains: `docs/02-architecture.md` (Strategy pattern).

## Before changing an exercise

1. Read `docs/pose-library.md` and `docs/03-coding-standards.md` (joint math)
2. Confirm MediaPipe landmark names (e.g. `LEFT_KNEE`)
3. Bump catalog `version` when thresholds or required landmarks change

## Required fields (no merge without these)

- `code`, localized `name` (`en`/`fr`/`rw`)
- `primary_joint`, `vertex`, `point_a`, `point_b`
- `min_angle_deg`, `max_angle_deg`, `target_reps`
- `stabilization_rules` (at least one)
- `feedback` for `too_slow`, `too_fast`, `incorrect_form` with `rw` + `audio`

## Implementation pattern

- Validation strategy class per exercise family when logic diverges
- Shared angle math in biomechanics module (Law of Cosines; 0–180°; handle 3D flip)
- Backend may re-validate submitted ROM against the library version on the session
- Mobile reads same versioned catalog

## Safety checks

| Check | Action |
| :--- | :--- |
| Outlier jump | Reject noisy frames (`docs/06-security.md`) |
| Low confidence | Do not credit rep |
| Compensation | Increment events; optional voice cue |
| Threshold nonsense | min < max; angles in 0–180 |

## Tests (mandatory)

- Golden unit test for any new/changed angle geometry (e.g. right triangle → 90°)
- Fixture: sample landmarks for the exercise pass/fail threshold
- If Strategy added: unit test both pass and fail compensation

## Referral / analytics hooks

Do not weaken plateau rule without product approval:

- Alert when ROM does not improve by >2% over 7-day moving average (product rule in agent context)

## Definition of done

- Schema checklist complete
- Catalog version bumped
- Tests green
- No hardcoded thresholds left in UI
- Production checklist in `.cursor/skills/production-engineering/SKILL.md`
