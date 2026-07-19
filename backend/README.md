# Kira RPM Backend

FastAPI API for Remote Patient Monitoring. Follows the Engineering Handbook under `../docs/`.

## Rules enforced

- Router → Service → Repository
- Kira error envelope
- JWT access + refresh, RBAC
- Alembic migrations
- Pose library catalog
- Session upload (no video) + AI frame validation
- Rate limits, GZip, DB pooling (Postgres)
- Indexes for patient session queries

## Setup

```bash
cd backend
cp .env.example .env
uv sync --group dev
uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

- OpenAPI: http://127.0.0.1:8000/docs  
- Ready: http://127.0.0.1:8000/api/v1/ready  

### Migrations (Alembic)

```bash
# After setting DATABASE_URL
uv run alembic upgrade head
# New revision after model changes:
# uv run alembic revision --autogenerate -m "describe change"
```

For local SQLite, `AUTO_CREATE_TABLES=true` also creates tables on startup. Prefer Alembic for staging/prod (`AUTO_CREATE_TABLES=false`).

## Tests

```bash
uv run pytest
```

## Throughput / load

See [docs/PERFORMANCE.md](docs/PERFORMANCE.md).

Multi-worker run:
```bash
uv run uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4 --loop uvloop --http httptools
```

Locust (API must be running; disable rate limit for synthetic load):
```bash
RATE_LIMIT_ENABLED=false uv run uvicorn app.main:app --host 127.0.0.1 --port 8000
uv run locust -f locustfile.py --host http://127.0.0.1:8000 --headless -u 50 -r 20 -t 20s --only-summary
```

See [docs/PERFORMANCE.md](docs/PERFORMANCE.md).
## Frontend-oriented endpoints

| Method | Path | Who |
| :--- | :--- | :--- |
| POST | `/api/v1/auth/register` | public |
| POST | `/api/v1/auth/login` | public |
| POST | `/api/v1/auth/refresh` | public |
| GET | `/api/v1/auth/me` | any auth |
| GET | `/api/v1/patients` | DOCTOR / ADMIN |
| GET | `/api/v1/exercises` | any auth |
| POST | `/api/v1/sessions` | PATIENT |
| GET | `/api/v1/sessions` | PATIENT |
| GET | `/api/v1/sessions/patient/{id}` | self / assigned doctor / admin |
| POST | `/api/v1/validation/pose-frame` | any auth |
