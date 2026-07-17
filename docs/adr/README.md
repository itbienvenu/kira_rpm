# Architecture Decision Records (ADR)

ADRs capture **why** we chose a significant technical direction so future humans and agents do not re-litigate settled decisions.

## When to write an ADR

- New major dependency or service boundary
- Auth, data residency, or privacy model change
- API versioning / breaking change policy
- Mobile AI runtime or offline sync strategy change
- Anything expensive to reverse

## Process

1. Copy [template.md](template.md) to `NNNN-title.md` (e.g. `0001-fastapi-sqlalchemy.md`)
2. Fill Context, Decision, Consequences
3. Status: Proposed → Accepted → (optional) Deprecated / Superseded
4. Link from PR and from [02-architecture.md](../02-architecture.md) if structural

## Index

| ADR | Title | Status |
| :--- | :--- | :--- |
| [0001](0001-edge-ai-no-video.md) | Edge AI and no-video rule | Accepted |
