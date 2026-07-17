# 03 — Coding Standards

Coding standards and quality requirements for contributors and AI agents. Clinical safety and maintainability come first.

**Owner of:** naming conventions, frontend/backend layering detail, exception/logging implementation notes, i18n file layout, pre-commit tools.  
**Not owner of:** domains/patterns ([02-architecture.md](02-architecture.md)), HTTP envelopes ([04-api-guidelines.md](04-api-guidelines.md)), branches ([07-git-workflow.md](07-git-workflow.md)).  
**Precedence:** [DOC_MAP.md](DOC_MAP.md).

---

## 1. Naming conventions

### 1.1 General

- Descriptive names. Abbreviations only when standard (`ROM`, `RPM`).
- English for all code identifiers.

### 1.2 Backend (Python / FastAPI)

- Packages/folders: `snake_case`
- Classes: `PascalCase`
- Functions/variables: `snake_case`
- Constants: `UPPER_SNAKE_CASE`
- Files: `snake_case` (e.g. `auth_router.py`, `joint_angle_calculator.py`)

### 1.3 Frontend (React / React Native / TypeScript)

- Components: `PascalCase` (`ExerciseCamera.tsx`)
- Hooks: `camelCase` with `use` (`usePoseDetection.ts`)
- Variables/functions: `camelCase`
- Files: `kebab-case` for non-components; `PascalCase` for React components

---

## 2. Layering

### 2.1 Backend

1. **Models** — SQLAlchemy domain tables
2. **Schemas** — Pydantic request/response DTOs
3. **Repositories** — CRUD / queries
4. **Services** — business logic, joint math orchestration, analytics
5. **Routers** — HTTP only: parse, authorize, call service

### 2.2 Frontend

1. **UI components** — presentational
2. **Screens/views** — layout and navigation
3. **Hooks** — API, camera/AI, local state
4. **Services** — HTTP client and storage
5. **Store** — Zustand for global client state

---

## 3. Joint and AI math

- Landmark names: MediaPipe names (`LEFT_SHOULDER`, `RIGHT_HIP`).
- Angle functions accept three points (vertex, A, B); return **degrees (0–180)**.
- Every session records a `confidence_score` for landmark quality.
- Golden tests required for angle helpers (see [05-testing-strategy.md](05-testing-strategy.md) / CI).

---

## 4. Error handling and logging

### 4.1 Custom exceptions

Business errors raise `KiraBaseException` (or subclasses). API JSON shape is defined only in `API_GUIDELINES.md`.

```python
class KiraBaseException(Exception):
    def __init__(
        self,
        status_code: int,
        error_code: str,
        message: str,
        details: dict | None = None,
    ):
        self.status_code = status_code
        self.error_code = error_code
        self.message = message
        self.details = details or {}
```

Examples: `ClinicalException`, `AuthException`, `ResourceNotFoundException`.

### 4.2 Global handler

Register in `main.py`: log, then return the Kira error envelope.

```python
@app.exception_handler(KiraBaseException)
async def kira_exception_handler(request: Request, exc: KiraBaseException):
    logging.error(
        "Error [%s]: %s | Details: %s",
        exc.error_code,
        exc.message,
        exc.details,
    )
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "success": False,
            "error_code": exc.error_code,
            "message": exc.message,
            "details": exc.details,
        },
    )
```

### 4.3 Logging configuration

- Paths: `/var/log/kira/api.log` (prod) or `./logs/api.log` (dev)
- Format: `[TIMESTAMP] [LEVEL] [MODULE] - MESSAGE`
- Use `RotatingFileHandler` (e.g. 10MB × 5 backups) plus console

### 4.4 Service usage

```python
if calculated_angle < protocol.min_angle:
    raise KiraBaseException(
        status_code=400,
        error_code="CLINICAL_ROM_MISMATCH",
        message="Patient failed to reach the required range of motion.",
        details={"required": 160, "achieved": 142},
    )
```

### 4.5 Frontend

- `try/catch` around camera and pose pipelines
- Error Boundary on the doctor dashboard
- Patient app: Kinyarwanda voice feedback for recoverable form errors

---

## 5. Logging and privacy

- Never log patient name, phone, or raw video. Use `patient_id`.
- Levels: `INFO` (session started), `WARNING` (low confidence), `ERROR` (DB down).
- Audit doctor access to patient records (details in `SECURITY.md`).

---

## 6. Dependency injection

### Backend

```python
@router.post("/")
async def save_session(
    session: SessionCreate,
    db: AsyncSession = Depends(get_db),
):
    ...
```

### Frontend

Inject services via context or hooks (e.g. `AuthService`).

---

## 7. i18n and content

- Never hardcode user-visible strings in components.
- Files:
  - `en.json` — default for dashboards
  - `fr.json` — doctor dashboard
  - `rw.json` — primary for patient app
- Kinyarwanda audio: name by intent (`feedback_keep_straight.mp3`).

---

## 8. Git and CI

Branch names, commits, PR checks: **[07-git-workflow.md](07-git-workflow.md)**.  
Pipeline: **[08-ci-cd.md](08-ci-cd.md)**.

Local pre-commit expectation:

- Python: `ruff`
- TypeScript: `eslint`
- Angle math golden tests must pass before deploy
