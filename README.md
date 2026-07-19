# Kira RPM (Haguruka)

AI-powered telerehabilitation for Remote Patient Monitoring in Rwanda. Patients perform prescribed exercises at home with on-device pose estimation; clinicians track recovery on a web dashboard. Raw video never leaves the device — only joint landmarks and angles are synced.

## Engineering handbook (SDLC → production)

Start here: **[docs/00-engineering-handbook.md](docs/00-engineering-handbook.md)**

| Chapter | Doc |
| :--- | :--- |
| Principles / planning | [01](docs/01-engineering-principles.md) |
| Architecture | [02](docs/02-architecture.md) |
| Coding standards | [03](docs/03-coding-standards.md) |
| API guidelines | [04](docs/04-api-guidelines.md) |
| Testing | [05](docs/05-testing-strategy.md) |
| Security | [06](docs/06-security.md) |
| Git workflow | [07](docs/07-git-workflow.md) |
| CI/CD | [08](docs/08-ci-cd.md) |
| Deployment | [09](docs/09-deployment.md) |
| Monitoring | [10](docs/10-monitoring.md) |
| AI policy | [11](docs/11-ai-development-policy.md) |
| Definition of Done | [12](docs/12-definition-of-done.md) |
| ADRs | [docs/adr/](docs/adr/) |
| Ownership map | [docs/DOC_MAP.md](docs/DOC_MAP.md) |

### Agent skills

| Skill | For |
| :--- | :--- |
| [production-engineering](.cursor/skills/production-engineering/SKILL.md) | Buyable / hospital-ready quality bar |
| [backend](.cursor/skills/backend/SKILL.md) | FastAPI APIs |
| [ui-dashboard](.cursor/skills/ui-dashboard/SKILL.md) | Doctor React dashboard |
| [mobile](.cursor/skills/mobile/SKILL.md) | Patient React Native app |
| [clinical-exercise](.cursor/skills/clinical-exercise/SKILL.md) | Pose library and joint math |

## Tech stack (locked)

- **Backend:** FastAPI, Python 3.11+, SQLAlchemy 2.0, PostgreSQL 16, JWT auth (`uv`)
- **Mobile:** React Native + on-device MediaPipe/ML Kit, Zustand, React Query
- **Dashboard:** React 19, Vite 6, Tailwind, shadcn/ui

## Target monorepo layout

```text
KIRA_RPM/
  backend/          # FastAPI API
  mobile/           # Patient React Native app
  dashboard/        # Doctor web app
  docs/             # Engineering handbook + domain appendices
  .cursor/rules/    # Cursor agent rules
  .cursor/skills/   # Cursor agent skills
```

## How to run (when packages exist)

### Backend

```bash
cd backend
cp .env.example .env
uv sync --group dev
uv run uvicorn app.main:app --reload
```

- OpenAPI: http://127.0.0.1:8000/docs
- Details: [backend/README.md](backend/README.md)
- Tests: `cd backend && uv run pytest`

### Dashboard

```bash
cd dashboard
cp .env.example .env
npm install
npm run dev
```

Open http://127.0.0.1:5173 — see [dashboard/README.md](dashboard/README.md).

### Mobile (patient app)

Prefer **GitHub Actions → Android APK Release** for a MediaPipe APK (see [mobile/README.md](mobile/README.md)).

Local Expo Go (limited, no MediaPipe):

```bash
cd mobile && npm install && npx expo start
```

Set `EXPO_PUBLIC_API_BASE_URL` to your PC LAN IP. Backend: `--host 0.0.0.0`. Demo: `patient@kira.rw` / `securepass1`.

## Core product rules

- Edge AI only for vision; no video upload ([ADR 0001](docs/adr/0001-edge-ai-no-video.md))
- Kinyarwanda first for patient-facing feedback
- API-first: Swagger before frontend
- Meet [Definition of Done](docs/12-definition-of-done.md) before shipping

## Contact

Lead: Mwimule Bienvenu (bienvenugashema@gmail.com)
