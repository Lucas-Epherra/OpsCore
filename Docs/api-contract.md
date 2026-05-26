# OpsCore API Contract

## Purpose

This document defines the current API contract used by the OpsCore MVP.

The frontend is already integrated with the real Django REST Framework backend deployed on Render. This document reflects the implemented MVP flow and should be used as the source of truth for frontend/backend alignment.

---

## Current MVP Scope

The implemented MVP supports:

1. Real authentication with HttpOnly cookies.
2. Private route protection.
3. Role-based navigation and UI guards.
4. Listing incidents.
5. Getting incident detail by ID.
6. Creating incident reports.
7. Listing active technicians.
8. Assigning technicians to incidents.
9. Resolving incidents with a solution note.
10. Reading catalog data for incident creation.
11. Reviewing dashboard/reports data.

Validated core flow:

```txt
Operator creates an incident
Supervisor assigns a technician
Technician resolves the incident
Supervisor / Manager reviews traceability
```

---

## Base URL

Production backend API:

```txt
https://s04-26-equipo-19-web-app-development.onrender.com/api
```

Frontend environment variable:

```env
NEXT_PUBLIC_API_URL=https://s04-26-equipo-19-web-app-development.onrender.com/api
```

> Do not add a trailing slash to `NEXT_PUBLIC_API_URL`.

---

## Authentication Strategy

OpsCore uses backend-managed HttpOnly cookies.

The frontend:

- Sends authenticated requests with `credentials: "include"`.
- Does not store access tokens in `localStorage`.
- Does not store refresh tokens in `localStorage`.
- Does not send `Authorization: Bearer`.
- Validates the active session through `GET /api/auth/me/`.
- May cache only non-sensitive user data for UI rendering.

---

## API Conventions

The backend currently uses Django REST Framework conventions.

Relevant implementation notes:

- Endpoint paths are Spanish because backend resources use `reportes`, `usuarios`, `areas`, etc.
- JSON fields are mostly `snake_case`.
- Frontend maps backend values to Spanish UI labels.
- Dates are returned by the backend.
- IDs are numeric in current backend responses.
- Frontend normalization lives in `frontend/src/lib/api.js` and `frontend/src/lib/authApi.js`.

---

## Role Names

Expected role values:

```txt
operador
supervisor
tecnico
manager
admin
```

Frontend may map these to labels:

```txt
Operador
Supervisor
Técnico
Manager
Admin
```

---

## Main Resources

### Reporte / Incident

The frontend normalizes backend `Reporte` objects into the UI incident model.

Relevant backend fields commonly consumed by frontend:

```txt
id
titulo
descripcion
area
area_nombre
tipo_incidente
tipo_incidente_nombre
otro_tipo
prioridad
estado
turno
sector_ubicacion
reportado_por_nombre
asignado_a
asignado_a_nombre
fecha_reporte
fecha_asignacion
fecha_resolucion
tiempo_resolucion
solucion
causa_raiz
historial
archivos
```

### Usuario / Assignable technician

Relevant fields consumed by frontend:

```txt
id
nombre
email
rol
area
activo
```

The technician selector must only use active technician users returned by:

```txt
GET /api/usuarios/tecnicos/
```

---

# Endpoints

## Authentication

### Login

```http
POST /api/auth/login/
```

Expected request body:

```json
{
  "email": "operador@opscore.com",
  "password": "password"
}
```

Expected behavior:

- Backend validates credentials.
- Backend sets HttpOnly cookies.
- Frontend then validates session using `GET /api/auth/me/`.

---

### Logout

```http
POST /api/auth/logout/
```

Expected behavior:

- Backend invalidates the session/cookies.
- Frontend clears non-sensitive cached user data.
- User is redirected to the public entry page.

---

### Refresh token/session

```http
POST /api/auth/token/refresh/
```

Used only if the backend session strategy requires it.

---

### Current authenticated user

```http
GET /api/auth/me/
```

Expected behavior:

- Returns the authenticated user if session cookies are valid.
- Returns `401` when there is no active session.

Example user shape:

```json
{
  "id": 1,
  "email": "operador@opscore.com",
  "nombre": "Operador",
  "rol": "operador",
  "area": 5,
  "area_nombre": "Producción"
}
```

---

## Incidents / Reports

### List reports

```http
GET /api/reportes/
```

Expected roles:

```txt
operador
supervisor
tecnico
manager
admin
```

Actual visibility depends on backend permissions.

Success response:

```http
200 OK
```

Returns an array of report objects.

---

### Create report

```http
POST /api/reportes/
```

Expected roles:

```txt
operador
admin
```

Expected request body:

```json
{
  "titulo": "Falla en cinta transportadora",
  "descripcion": "La cinta se detuvo durante la línea de producción.",
  "area": 5,
  "tipo_incidente": 1,
  "prioridad": "alta",
  "turno": "manana",
  "sector_ubicacion": "Línea 2, sector envasado"
}
```

If the user selects a custom incident type, frontend may send:

```json
{
  "otro_tipo": "Otro caso operativo"
}
```

instead of `tipo_incidente`.

Success response:

```http
201 Created
```

or:

```http
200 OK
```

depending on backend implementation.

---

### Get report detail

```http
GET /api/reportes/<id>/
```

Success response:

```http
200 OK
```

Not found response:

```http
404 Not Found
```

---

### Assign technician

```http
PATCH /api/reportes/<id>/asignar/
```

Expected roles:

```txt
supervisor
manager
admin
```

Expected request body:

```json
{
  "asignado_a": 5
}
```

Expected success behavior:

- The selected technician is assigned.
- Report status changes to `en_proceso`.
- Assignment date is stored.
- History is updated if backend returns history entries.

Success response:

```http
200 OK
```

Important:

```txt
The technician selector must load users from GET /api/usuarios/tecnicos/.
Do not use GET /api/usuarios/ for assignment selector data.
```

---

### Resolve report

```http
PATCH /api/reportes/<id>/resolver/
```

Expected role:

```txt
tecnico asignado
```

Expected request body:

```json
{
  "solucion": "Se revisó el equipo, se reemplazó la pieza dañada y se verificó funcionamiento."
}
```

Expected success behavior:

- Report status changes to closed/resolved according to backend mapping.
- Solution is stored.
- Resolution date is stored.
- List and detail views persist the final state after reload.

Success response:

```http
200 OK
```

---

### Report attachments

```http
GET /api/reportes/<id>/adjuntos/
```

Current frontend should not break if attachments are empty.

---

### Dashboard data

```http
GET /api/reportes/dashboard/
```

May be used by the dashboard/reports layer if available.

The current frontend may also derive basic metrics from:

```http
GET /api/reportes/
```

---

## Catalogs

### Areas

```http
GET /api/areas/
```

Returns operational areas.

---

### Incident types

```http
GET /api/tipos-incidente/
```

Used by the incident creation form.

---

### Root causes

```http
GET /api/causas-raiz/
```

Used by reports/analysis views if implemented.

---

### Active technicians

```http
GET /api/usuarios/tecnicos/
```

Expected roles:

```txt
supervisor
manager
admin
```

Expected behavior:

- Returns active users with technician role.
- Used to populate the assignment selector.
- Should return `403` for roles that cannot assign or view technicians if backend enforces that rule.

Example response:

```json
[
  {
    "id": 5,
    "nombre": "Técnico",
    "email": "tecnico@opscore.com",
    "rol": "tecnico",
    "area": 6,
    "activo": true
  }
]
```

---

### General users

```http
GET /api/usuarios/
```

This endpoint is for general user management and should not be used by the technician assignment selector.

Expected access may be restricted to manager/admin depending on backend permissions.

---

# Status and Value Mapping

## Priority

Backend values:

```txt
baja
media
alta
critica
```

Frontend labels:

```txt
Baja
Media
Alta
Crítica
```

## Status

Backend values:

```txt
abierto
en_proceso
resuelto
cerrado
```

Frontend labels:

```txt
Abierto
En proceso
Cerrado
```

## Shift

Backend values:

```txt
manana
tarde
noche
```

Frontend labels:

```txt
Mañana
Tarde
Noche
```

---

# Error Handling

The backend may return DRF-style errors.

Common formats:

```json
{
  "detail": "Usted no tiene permiso para realizar esta acción."
}
```

```json
{
  "field_name": ["Error message."]
}
```

Frontend should extract a readable message from:

```txt
detail
message
first validation field
```

---

# Expected HTTP Status Codes

```txt
200 OK             Successful GET/PATCH/login/logout depending on endpoint
201 Created        Successful POST report creation
400 Bad Request    Invalid request body or validation error
401 Unauthorized   Missing or invalid session
403 Forbidden      Authenticated user without permission
404 Not Found      Resource not found
500 Server Error   Unexpected backend error
```

---

# Frontend Integration Notes

Frontend API calls are centralized mainly in:

```txt
frontend/src/lib/api.js
frontend/src/lib/authApi.js
```

Current architecture expectation:

```txt
UI components
  ↓
hooks/client components
  ↓
lib/api.js / lib/authApi.js
  ↓
Django REST API
```

UI components should not depend on local route handlers or fake incident persistence for the main lifecycle.

---

# QA-Critical Contract Rules

Before demo or production QA, validate:

- `POST /api/auth/login/` works.
- `GET /api/auth/me/` works after login.
- `POST /api/reportes/` creates incidents.
- `GET /api/reportes/` lists incidents.
- `GET /api/reportes/<id>/` loads detail.
- `GET /api/usuarios/tecnicos/` loads active technicians for supervisor/manager/admin.
- `PATCH /api/reportes/<id>/asignar/` assigns technician.
- `PATCH /api/reportes/<id>/resolver/` resolves incident.
- No visible UI depends on mock incident storage.
- No access/refresh token is stored in `localStorage`.

---

# Open Items

The following items may still require backend/product confirmation:

1. Final incident visibility rules by role and area.
2. Whether technicians can only resolve incidents assigned to them.
3. Whether managers can resolve incidents or only supervise.
4. Whether admins should have all actions or a restricted administration scope.
5. Whether `/api/reportes/dashboard/` replaces or complements metrics derived from `/api/reportes/`.
6. Final production CORS origins for Vercel Preview and Production domains.
7. Final production test accounts for all roles.

---

# Minimum Backend Contract for Current MVP

The current MVP requires at least:

```txt
POST   /api/auth/login/
POST   /api/auth/logout/
GET    /api/auth/me/

GET    /api/reportes/
POST   /api/reportes/
GET    /api/reportes/<id>/
PATCH  /api/reportes/<id>/asignar/
PATCH  /api/reportes/<id>/resolver/

GET    /api/tipos-incidente/
GET    /api/usuarios/tecnicos/
```

With role permissions aligned to the validated operational flow.
