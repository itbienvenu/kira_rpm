---
name: ui-dashboard
description: >-
  Builds production doctor dashboard UI for Kira RPM with React 19, Vite,
  Tailwind, shadcn/ui, charts, i18n, accessibility, and API-contract-first
  integration. Use when editing dashboard/, doctor web screens, ROM charts,
  patient lists, or clinician UX.
---

# UI Dashboard Skill (Doctor Web)

Clinician-facing product UI. Must feel procurement-ready: reliable, clear, accessible — not a prototype theme.

Stack: React 19 + Vite 6 + Tailwind + shadcn/ui. No Bootstrap/MUI.

## Before coding

1. Confirm API exists in Swagger or add backend contract first (`docs/04-api-guidelines.md`)
2. Read `docs/03-coding-standards.md` (layers, naming) and `docs/06-security.md` (roles)
3. Languages: English + French required; scaffold Kinyarwanda keys if strings are shared

## Architecture

```text
pages/screens → hooks (React Query) → services (API client) → UI components
```

- Components stay presentational when possible
- Server state: React Query; ephemeral UI: local state; rare global: Zustand
- Typed DTOs matching API `snake_case` → map to view models in one place

## UX bar (corporate / hospital)

Every screen needs:

| State | Required |
| :--- | :--- |
| Loading | Skeleton or explicit progress — no blank flash |
| Empty | Clear next action (e.g. assign exercise) |
| Error | User-safe message; map `error_code` when useful |
| Forbidden | Explain lack of access; no raw 403 JSON |

Also:

- Patient identifiers careful; no accidental PII in URLs beyond UUID
- Charts (Recharts/Chart.js): labeled axes, units (degrees), date range, print-friendly enough for clinical review
- Destructive actions: confirm dialog
- Keyboard reachable controls; visible focus; labels on inputs (WCAG 2.1 AA target)

## Visual / design constraints

- Follow existing shadcn theme; do not invent a second design system
- Prefer clarity over decoration; avoid emoji in UI copy
- Dense clinical tables OK; keep filters and sort explicit
- Cards only when they group an interaction — not as default layout chrome

## i18n

- All copy via `en.json` / `fr.json` (and `rw.json` if scaffolded)
- Never hardcode English strings in JSX

## API integration

- Auth: Bearer access token; refresh per security design
- Handle `success: false` envelope; surface `message` / `error_code`
- Paginate lists; never fetch unbounded patient/session sets
- Do not call endpoints missing from OpenAPI

## Tests

- Component tests for critical forms (assign patient, acknowledge alert)
- At least one flow test for auth-gated navigation when harness exists

## Definition of done

`.cursor/skills/production-engineering/SKILL.md` plus responsive layout check (desktop clinician primary; usable tablet).
