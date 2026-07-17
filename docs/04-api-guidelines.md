# 04 — API Guidelines

Standards for designing, documenting, and consuming the Kira RPM RESTful API. Ensures the FastAPI backend stays consistent for the React Native patient app, doctor dashboard, and future hospital EMR systems.

**Owner of:** URL design, HTTP methods/status codes, success/error JSON envelopes, pagination/filter/sort, OpenAPI process.  
**Not owner of:** JWT lifecycle/RBAC ([06-security.md](06-security.md)), rate-limit numbers ([06-security.md](06-security.md)).  
**Precedence:** [DOC_MAP.md](DOC_MAP.md).

---

## 1. General principles

- **Protocol:** HTTPS only.
- **Format:** JSON request and response bodies.
- **Case:** `snake_case` for all JSON keys.
- **Stateless:** No server session state; identity comes from the JWT.

---

## 2. URL design and versioning

### 2.1 Versioning

- **Format:** `/api/v1/`
- **Example:** `https://api.kirarpm.rw/api/v1/sessions`

### 2.2 Resource-oriented URLs

Use plural nouns, not verbs.

- Good: `GET /api/v1/patients`
- Bad: `GET /api/v1/get_all_patients`

### 2.3 Resource nesting

Limit nesting to one level.

- Good: `GET /api/v1/patients/{uuid}/sessions`
- Bad: `GET /api/v1/doctors/{id}/patients/{id}/sessions`

Use UUIDs in path params, never auto-increment integers.

---

## 3. HTTP methods and status codes

### 3.1 Methods

| Method | Usage |
| :--- | :--- |
| GET | Retrieve a resource or collection |
| POST | Create a resource |
| PUT | Full replace of a resource |
| PATCH | Partial update (preferred for clinical profiles) |
| DELETE | Remove a resource |

### 3.2 Status codes

- `200 OK` — success
- `201 Created` — resource created (e.g. session saved)
- `400 Bad Request` — validation or clinical rule violation
- `401 Unauthorized` — missing/invalid token
- `403 Forbidden` — authenticated but not allowed
- `404 Not Found` — resource missing
- `429 Too Many Requests` — rate limit exceeded
- `500 Internal Server Error` — unexpected failure (do not expose internals to clients)

---

## 4. Request and response standards

### 4.1 Success envelope

```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "full_name": "Jean Bosco",
    "current_rom": 145.2
  },
  "metadata": {
    "timestamp": "2024-07-20T10:00:00Z"
  }
}
```

### 4.2 Error envelope (locked)

This is the **only** API error shape. Do not use RFC 7807 Problem Details.

```json
{
  "success": false,
  "error_code": "CLINICAL_VALIDATION_FAILED",
  "message": "The patient's joint coordinates were outside of the clinical frame.",
  "details": {
    "missing_landmark": "left_ankle"
  }
}
```

Raise domain exceptions from services; map them via the global handler described in [03-coding-standards.md](03-coding-standards.md).

---

## 5. Pagination, filtering, and sorting

Optimize for low-bandwidth environments. Never return unbounded lists.

### 5.1 Pagination (offset default)

Default: offset pagination.

- Request: `GET /api/v1/sessions?limit=20&offset=0`
- Response `metadata` (or top-level pagination object inside `data`) should include `total_count`, `limit`, `offset`, and optional `next` / `previous` links.

Cursor pagination is optional for high-volume time-series endpoints when offset becomes expensive; document the cursor params on that endpoint in OpenAPI.

### 5.2 Filtering

- `GET /api/v1/patients?status=recovering`
- `GET /api/v1/alerts?severity=high`

### 5.3 Sorting

- `GET /api/v1/sessions?sort=-created_at` (descending)

---

## 6. Security hooks (API surface)

### 6.1 Authentication header

Protected endpoints require:

```http
Authorization: Bearer <JWT_TOKEN>
```

Token lifetimes, refresh cookies/storage, blacklist, and RBAC: [06-security.md](06-security.md).

### 6.2 Rate limiting

Enforce limits defined in [06-security.md](06-security.md) (login throttle and general API throttle). Return `429` when exceeded.

### 6.3 Compression and caching

- Support Gzip for responses.
- Use `ETag` or `Cache-Control` for relatively static resources such as the PoseLibrary so mobile clients avoid re-downloading unchanged catalogs.

---

## 7. Documentation (Swagger / OpenAPI)

- Document every endpoint in FastAPI Swagger UI (`/docs`).
- Each endpoint needs a description of clinical purpose.
- Provide example request bodies via Pydantic schemas.

### Integration rule

Before any frontend code is written, the corresponding API endpoint must be defined in Swagger. Mobile and web teams work in parallel against the contract (mocks allowed).
