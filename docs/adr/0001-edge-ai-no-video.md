# ADR 0001: Edge AI and no-video rule

- **Status:** Accepted
- **Date:** 2026-07-18
- **Deciders:** Kira RPM engineering

## Context

Kira RPM performs pose estimation for home rehab in Rwanda. Uploading video would increase bandwidth cost, raise privacy/compliance risk under Law N° 058/2021, and complicate hospital procurement.

## Decision

Run MediaPipe/ML Kit pose estimation **on the patient device**. Transmit and store only landmark coordinates, derived angles, reps, confidence, and compensation events. Never transmit or store raw video/images on Kira servers.

## Alternatives considered

1. **Server-side video processing** — rejected: bandwidth, storage, privacy, latency.
2. **Short encrypted video clips for clinicians** — rejected for v1; revisit only with explicit consent, legal review, and residency controls.

## Consequences

- Positive: stronger privacy story; works better on 2G/3G; simpler compliance narrative.
- Negative: device performance varies; must handle low-confidence frames and offline queues.
- Follow-up: enforce in API validation, mobile network layer reviews, and security checklist.
