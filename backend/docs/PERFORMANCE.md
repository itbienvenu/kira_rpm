# Performance and capacity notes for Kira RPM API

## What “many requests per second” needs

Throughput is not one number — it depends on hardware, DB, payload size, and workers.
This backend is structured for **high concurrency**:

| Lever | What we did |
| :--- | :--- |
| Async I/O | FastAPI + async SQLAlchemy sessions |
| DB pool | `DB_POOL_SIZE` / `DB_MAX_OVERFLOW` for PostgreSQL |
| Indexes | `patient_id`, `started_at`, `client_generated_id`, email |
| Compression | GZip middleware for larger JSON |
| Stateless JWT | Horizontal scale without sticky sessions |
| Rate limits | Protect auth and API (in-process; use Redis multi-worker later) |
| Edge AI | Pose video stays on device — API only gets small angle JSON |

Session uploads are small vs video — that is the main capacity advantage.

## Local vs production run

**Dev (1 process):**
```bash
uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Production-ish (multiple workers, more RPS):**
```bash
uv run uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4 --loop uvloop --http httptools
```

Rule of thumb: start with `workers ≈ CPU cores`. Put PostgreSQL on a separate host for real load.

## Measure yourself (Locust)

1. Start API  
2. Run:
```bash
uv run locust -f locustfile.py --host http://127.0.0.1:8000 --headless -u 50 -r 10 -t 30s --only-summary
```

Interpret:
- **RPS** — requests per second handled  
- **p95 latency** — should stay low for health/exercises on local hardware  
- Failures should be ~0 (except intentional rate limits)

## Honest capacity expectations

| Setup | Rough expectation |
| :--- | :--- |
| Laptop + **SQLite** + 1 worker | Fine for dev; **not** for concurrent writes (DB locks) |
| 4 workers + **PostgreSQL** (same LAN) | Typically **hundreds** of RPS for light endpoints |
| Scaled API replicas + managed Postgres | **Thousands** of RPS with load balancer |

## Measured on this machine (single uvicorn worker + SQLite)

Locust: 50 users, 20s, rate limit off, shared auth token:

- **~295 req/s** aggregate, **0% failures**
- Health/ready p50 ~**47 ms**
- Authenticated exercises/me slower (DB + JWT) but stable under concurrency

With **PostgreSQL + `--workers 4`**, expect substantially higher RPS on the same laptop/server.

**Important:** Locust mass-register against SQLite will show failures (`database is locked`). That is SQLite, not FastAPI. For production RPS claims use PostgreSQL and the shared-token Locust file (read-heavy paths).

## Frontend-ready checklist

- CORS includes Vite `http://localhost:5173`
- Access + refresh tokens on login/register
- OpenAPI at `/docs`
- `/api/v1/patients` for doctor dashboard
- `/api/v1/ready` for deploy probes
- Alembic: `uv run alembic upgrade head`
