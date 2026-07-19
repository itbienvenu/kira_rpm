# Kira RPM Doctor Dashboard

React 19 + Vite clinician UI for assigned patients and ROM session trends.

## Stack

- React 19, Vite, TypeScript
- Tailwind CSS v4
- TanStack Query, Zustand, Axios
- Recharts
- i18n: English + French

## Run

Backend must be on `http://127.0.0.1:8000`.

```bash
cd dashboard
cp .env.example .env
npm install
npm run dev
```

Open http://127.0.0.1:5173

## Demo accounts

Register via API (doctor + assigned patient):

```bash
# Doctor
curl -s -X POST http://127.0.0.1:8000/api/v1/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"email":"doctor@kira.rw","password":"securepass1","full_name":"Dr. Uwase","role":"DOCTOR"}'

# Use doctor user_id from response as assigned_doctor_id:
curl -s -X POST http://127.0.0.1:8000/api/v1/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"email":"patient@kira.rw","password":"securepass1","full_name":"Jean Bosco","role":"PATIENT","assigned_doctor_id":"<DOCTOR_UUID>"}'
```

Sign in on the dashboard with `doctor@kira.rw` / `securepass1`.

## Screens

- `/login` — branded clinician access (doctor/admin only)
- `/overview` — caseload + active prescription counts
- `/patients` — assigned patient table
- `/patients/:id` — assign exercise, manage prescriptions, ROM chart, sessions

## Assign exercise API (backend)

- `POST /api/v1/assignments/patient/{id}`
- `GET /api/v1/assignments/patient/{id}`
- `PATCH /api/v1/assignments/{id}`
- `GET /api/v1/assignments/overview`
