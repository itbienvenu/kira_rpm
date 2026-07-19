async def _register(client, email: str, role: str = "PATIENT") -> str:
    response = await client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "securepass1",
            "full_name": "Test User",
            "role": role,
        },
    )
    assert response.status_code == 200, response.text
    body = response.json()
    assert body["success"] is True
    return body["data"]["access_token"]


async def test_health(client):
    response = await client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert response.json()["data"]["status"] == "ok"


async def test_exercises_require_auth(client):
    response = await client.get("/api/v1/exercises")
    assert response.status_code == 401
    assert response.json()["success"] is False
    assert response.json()["error_code"] == "MISSING_TOKEN"


async def test_list_exercises(client):
    token = await _register(client, "patient1@example.com")
    response = await client.get(
        "/api/v1/exercises",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 200
    data = response.json()["data"]
    assert data["version"] == "0.1.0-mock"
    assert any(e["code"] == "knee_flexion_seated" for e in data["exercises"])


async def test_session_upload_and_idempotent(client, valid_session_upload):
    token = await _register(client, "patient2@example.com")
    headers = {"Authorization": f"Bearer {token}"}

    first = await client.post("/api/v1/sessions", json=valid_session_upload, headers=headers)
    assert first.status_code == 201, first.text
    assert first.json()["success"] is True
    session_id = first.json()["data"]["id"]

    second = await client.post("/api/v1/sessions", json=valid_session_upload, headers=headers)
    assert second.status_code == 201
    assert second.json()["data"]["id"] == session_id


async def test_doctor_cannot_upload_session(client, valid_session_upload):
    token = await _register(client, "doctor1@example.com", role="DOCTOR")
    response = await client.post(
        "/api/v1/sessions",
        json=valid_session_upload,
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 403
    assert response.json()["error_code"] == "PATIENT_ONLY"


async def test_validate_pose_frame_endpoint(client, valid_pose_frame):
    token = await _register(client, "patient3@example.com")
    response = await client.post(
        "/api/v1/validation/pose-frame",
        json=valid_pose_frame,
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 200, response.text
    assert response.json()["data"]["clinical_accepted"] is True


async def test_refresh_token(client):
    reg = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "refresh@example.com",
            "password": "securepass1",
            "full_name": "Refresh User",
            "role": "PATIENT",
        },
    )
    refresh = reg.json()["data"]["refresh_token"]
    response = await client.post("/api/v1/auth/refresh", json={"refresh_token": refresh})
    assert response.status_code == 200
    assert response.json()["data"]["access_token"]
    assert response.json()["data"]["refresh_token"]


async def test_doctor_lists_assigned_patients(client):
    doctor = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "doc@example.com",
            "password": "securepass1",
            "full_name": "Doc",
            "role": "DOCTOR",
        },
    )
    doctor_id = doctor.json()["data"]["user_id"]
    doctor_token = doctor.json()["data"]["access_token"]

    await client.post(
        "/api/v1/auth/register",
        json={
            "email": "assigned@example.com",
            "password": "securepass1",
            "full_name": "Patient A",
            "role": "PATIENT",
            "assigned_doctor_id": doctor_id,
        },
    )

    response = await client.get(
        "/api/v1/patients",
        headers={"Authorization": f"Bearer {doctor_token}"},
    )
    assert response.status_code == 200
    items = response.json()["data"]["items"]
    assert len(items) == 1
    assert items[0]["email"] == "assigned@example.com"


async def test_ready(client):
    response = await client.get("/api/v1/ready")
    assert response.status_code == 200
    assert response.json()["data"]["status"] == "ready"


async def test_assign_exercise_to_patient(client):
    doctor = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "assign_doc@example.com",
            "password": "securepass1",
            "full_name": "Assign Doc",
            "role": "DOCTOR",
        },
    )
    doctor_id = doctor.json()["data"]["user_id"]
    doctor_token = doctor.json()["data"]["access_token"]

    patient = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "assign_pat@example.com",
            "password": "securepass1",
            "full_name": "Assign Patient",
            "role": "PATIENT",
            "assigned_doctor_id": doctor_id,
        },
    )
    patient_id = patient.json()["data"]["user_id"]

    created = await client.post(
        f"/api/v1/assignments/patient/{patient_id}",
        headers={"Authorization": f"Bearer {doctor_token}"},
        json={
            "exercise_code": "knee_flexion_seated",
            "target_reps": 12,
            "sessions_per_week": 4,
            "notes": "Focus on controlled flexion",
        },
    )
    assert created.status_code == 201, created.text
    assert created.json()["data"]["status"] == "ACTIVE"
    assert created.json()["data"]["target_reps"] == 12

    listed = await client.get(
        f"/api/v1/assignments/patient/{patient_id}",
        headers={"Authorization": f"Bearer {doctor_token}"},
    )
    assert listed.status_code == 200
    assert listed.json()["data"]["total_count"] == 1

    overview = await client.get(
        "/api/v1/assignments/overview",
        headers={"Authorization": f"Bearer {doctor_token}"},
    )
    assert overview.status_code == 200
    assert overview.json()["data"]["patient_count"] >= 1
    assert overview.json()["data"]["active_assignments"] >= 1
