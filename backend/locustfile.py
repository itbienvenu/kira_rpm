"""
Locust load test for Kira RPM API (read-heavy, shared auth — fair RPS measure).

SQLite will choke on mass concurrent registers; this file registers once, then
hammers health/exercises/me — the path mobile/dashboard hit most often.

Run:
  uv run locust -f locustfile.py --host http://127.0.0.1:8000 \\
    --headless -u 50 -r 20 -t 20s --only-summary
"""

from __future__ import annotations

import threading
import uuid

from locust import HttpUser, between, events, task

_shared: dict = {"token": None, "lock": threading.Lock()}


@events.test_start.add_listener
def _bootstrap(environment, **_kwargs) -> None:
    """Create one patient before the swarm; all users reuse the token."""
    client = environment.runner.client if False else None  # placate linters
    del client
    host = environment.host.rstrip("/")
    import requests

    email = f"bench_{uuid.uuid4().hex[:8]}@example.com"
    response = requests.post(
        f"{host}/api/v1/auth/register",
        json={
            "email": email,
            "password": "securepass1",
            "full_name": "Bench User",
            "role": "PATIENT",
        },
        timeout=60,
    )
    response.raise_for_status()
    _shared["token"] = response.json()["data"]["access_token"]


class KiraApiUser(HttpUser):
    wait_time = between(0.01, 0.05)

    def _headers(self) -> dict[str, str]:
        token = _shared.get("token")
        return {"Authorization": f"Bearer {token}"} if token else {}

    @task(10)
    def health(self) -> None:
        self.client.get("/api/v1/health", name="health")

    @task(5)
    def ready(self) -> None:
        self.client.get("/api/v1/ready", name="ready")

    @task(4)
    def list_exercises(self) -> None:
        self.client.get("/api/v1/exercises", headers=self._headers(), name="list_exercises")

    @task(2)
    def me(self) -> None:
        self.client.get("/api/v1/auth/me", headers=self._headers(), name="auth_me")
