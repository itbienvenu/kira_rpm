# 01 — Engineering Principles

**Owner of:** planning, requirements practice, engineering culture, maintenance mindset.  
**Precedence:** [DOC_MAP.md](DOC_MAP.md).

---

## 1. Mission bar

Build software a hospital, clinic chain, or insurer can buy and operate: correct clinical data, strong privacy, predictable releases, and operable systems.

Prefer boring, proven patterns over novelty. Clinical safety beats cleverness.

---

## 2. Phase 1 — Planning

### Objectives

- Clarify business goal for the increment (e.g. home session sync, doctor ROM chart)
- Name stakeholders (patient, physiotherapist, clinic admin, hospital IT)
- Bound scope; list out-of-scope explicitly
- Rough effort and dependencies
- Identify risks (connectivity, consent, model accuracy, MoMo, hosting)

### Deliverables (lightweight is fine early)

| Artifact | Notes |
| :--- | :--- |
| Product vision | README + agent context |
| Functional requirements | Stories / issues |
| Non-functional requirements | Perf, privacy, offline, a11y |
| Risk register | Top risks + mitigations |
| Roadmap | Ordered milestones |

YAGNI applies: do not plan a patient social network before RPM core works.

---

## 3. Phase 2 — Requirements

Document for each feature:

- User story
- Acceptance criteria (Given / When / Then)
- Performance needs (latency, payload size for 2G/3G)
- Security / privacy needs
- Compliance needs (consent, audit, erasure)

### Story template

```text
As a <PATIENT | DOCTOR | ADMIN>
I want <capability>
So that <clinical or operational outcome>.
```

### Acceptance criteria template

```text
Given <precondition>
When <action>
Then <observable result>
And <error/edge case if relevant>
```

### Example (Kira)

```text
As a PATIENT
I want to complete a seated knee-flexion session offline
So that I can rehab at home without stable internet.

Given I finished a session with no network
When connectivity returns
Then the session uploads once (idempotent)
And the doctor can see updated ROM within sync SLA.
```

Definition of Ready: [12-definition-of-done.md](12-definition-of-done.md).

---

## 4. Engineering principles (always)

- **SOLID**, **DRY**, **KISS**, **YAGNI**
- Separation of concerns; Dependency Injection; composition over inheritance
- Domain names over `utils` / `helpers` ([02-architecture.md](02-architecture.md))
- Security and privacy are constraints, not features ([06-security.md](06-security.md))
- Observability is part of the feature ([10-monitoring.md](10-monitoring.md))
- AI assists; humans own merge and production ([11-ai-development-policy.md](11-ai-development-policy.md))

---

## 5. Phase 11 — Maintenance

Ongoing work is first-class:

- Bug fixes and clinical math corrections
- Dependency and security patches
- Performance and query optimization
- Refactors with tests green
- Documentation and ADR updates
- Dependency updates never skip CI or security scans

---

## 6. Documentation duty

Every feature updates the relevant owner docs (see DOC_MAP). Significant design choices get an [ADR](adr/). User-visible or API changes update CHANGELOG when the project maintains one.
