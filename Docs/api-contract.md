# OpsCore API Contract

## Purpose

This document defines the current API contract used by the OpsCore MVP.

The frontend is integrated with the real Django REST Framework backend deployed on Render. In production, browser requests are routed through a Next.js same-origin proxy before reaching the backend.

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
11. Reviewing dashboard and reports data.
12. Mobile/tablet navigation through a responsive hamburger drawer.

Validated core flow:

```txt
Operator creates an incident
Supervisor assigns a technician
Technician resolves the incident
Supervisor / Manager reviews traceability
```

---

## API Access Strategy

### Browser-facing API base URL

The browser must call the same-origin Next.js proxy:

```txt
/api/backend
```

Required public frontend variable:

```env
NEXT_PUBLIC_API_URL=/api/backend
```

### Server-side backend target

The Next.js proxy forwards requests server-side to the Django REST API on Render:

```txt
https://s04-26-equipo-19-web-app-development.onrender.com/api
```

Required server-only variable:

```env
BACKEND_API_URL=https://s04-26-equipo-19-web-app-development.onrender.com/api
```

### Important

`NEXT_PUBLIC_API_URL` must not point directly to Render in production.

Wrong:

```env
NEXT_PUBLIC_API_URL=https://s04-26-equipo-19-web-app-development.onrender.com/api
```

Correct:

```env
NEXT_PUBLIC_API_URL=/api/backend
```

---

## Frontend Proxy Layer

The proxy route is implemented at:

```txt
frontend/src/app/api/backend/[...path]/route.js
```

Request flow:

```txt
Browser
→ Vercel frontend domain
→ /api/backend/*
→ Next.js Route Handler
→ Render Django REST API
```

This avoids mobile authentication issues caused by cross-site cookies between Vercel and Render, especially in:

- Mobile browsers.
- Safari iOS.
- Embedded browsers such as WhatsApp WebView.
- HttpOnly cookie authentication flows.

### Endpoint Mapping

Browser request:

```txt
POST /api/backend/auth/login
```

Forwarded server-side to:

```txt
POST https://s04-26-equipo-19-web-app-development.onrender.com/api/auth/login/
```

Browser request:

```txt
GET /api/backend/auth/me
```

Forwarded server-side to:

```txt
GET https://s04-26-equipo-19-web-app-development.onrender.com/api/auth/me/
```

---

## Authentication Strategy

OpsCore uses backend-managed HttpOnly cookies.

The frontend:

- Sends authenticated requests with `credentials: "include"`.
- Does not store access tokens in `localStorage`.
- Does not store refresh tokens in `localStorage`.
- Does not send `Authorization: Bearer`.
- Validates the active session through `GET /api/backend/auth/me`.
- May cache only non-sensitive user data for UI rendering.

The backend:

- Validates credentials.
- Sets HttpOnly cookies.
- Invalidates session/cookies on logout.
- Protects private endpoints with backend permissions.

---

## API Conventions

- Backend resources use Spanish endpoint names such as `reportes`, `usuarios`, `areas`.
- JSON fields are mostly `snake_case`.
- Frontend maps backend values to Spanish UI labels.
- Dates are returned by the backend.
- IDs are numeric in current backend responses.
- Frontend normalization lives mainly in `frontend/src/lib/api.js` and `frontend/src/lib/authApi.js`.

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

Frontend labels:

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

### Usuario / Assignable Technician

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
GET /api/backend/usuarios/tecnicos
```

The proxy forwards that request to:

```txt
GET /api/usuarios/tecnicos/
```

---

# Endpoints

## Authentication

### Login

Browser-facing endpoint:

```http
POST /api/backend/auth/login
```

Backend target:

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
- Frontend validates session using `/api/backend/auth/me`.

---

### Logout

Browser-facing endpoint:

```http
POST /api/backend/auth/logout
```

Backend target:

```http
POST /api/auth/logout/
```

Expected behavior:

- Backend invalidates the session/cookies.
- Frontend clears non-sensitive cached user data.
- User is redirected to `/`.

---

### Current authenticated user

Browser-facing endpoint:

```http
GET /api/backend/auth/me
```

Backend target:

```http
GET /api/auth/me/
```

Expected behavior:

- Returns authenticated user if session cookies are valid.
- Returns `401` or `403` when there is no active session.

---

## Incidents / Reports

### List reports

```http
GET /api/backend/reportes
```

Backend target:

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

---

### Create report

```http
POST /api/backend/reportes
```

Backend target:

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

---

### Get report detail

```http
GET /api/backend/reportes/<id>
```

Backend target:

```http
GET /api/reportes/<id>/
```

---

### Assign technician

```http
PATCH /api/backend/reportes/<id>/asignar
```

Backend target:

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

Expected behavior:

- The selected technician is assigned.
- Report status changes to `en_proceso` or equivalent backend status.
- Assignment persists after reload.

---

### Resolve report

```http
PATCH /api/backend/reportes/<id>/resolver
```

Backend target:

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

Expected behavior:

- Report status changes to closed/resolved according to backend mapping.
- Solution is stored.
- Resolution date is stored.
- List and detail views persist the final state after reload.

---

## Catalogs

### Areas

```http
GET /api/backend/areas
```

Backend target:

```http
GET /api/areas/
```

### Incident types

```http
GET /api/backend/tipos-incidente
```

Backend target:

```http
GET /api/tipos-incidente/
```

### Root causes

```http
GET /api/backend/causas-raiz
```

Backend target:

```http
GET /api/causas-raiz/
```

### Active technicians

```http
GET /api/backend/usuarios/tecnicos
```

Backend target:

```http
GET /api/usuarios/tecnicos/
```

Important:

```txt
Do not use GET /api/usuarios/ for the assignment selector.
```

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
asignado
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

The backend may return DRF-style errors:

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

Frontend should extract readable messages from:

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

# QA-Critical Contract Rules

Before demo or production QA, validate:

- `POST /api/backend/auth/login` works.
- `GET /api/backend/auth/me` works after login.
- `POST /api/backend/reportes` creates incidents.
- `GET /api/backend/reportes` lists incidents.
- `GET /api/backend/reportes/<id>` loads detail.
- `GET /api/backend/usuarios/tecnicos` loads active technicians.
- `PATCH /api/backend/reportes/<id>/asignar` assigns technician.
- `PATCH /api/backend/reportes/<id>/resolver` resolves incident.
- Browser does not call Render directly.
- No access/refresh token is stored in `localStorage`.

---

# Open Items

The following items may still require backend/product confirmation:

1. Final incident visibility rules by role and area.
2. Whether technicians can only resolve incidents assigned to them.
3. Whether managers can resolve incidents or only supervise.
4. Whether admins should have all actions or a restricted administration scope.
5. Whether `/api/reportes/dashboard/` replaces or complements metrics derived from `/api/reportes/`.
6. Final production test accounts for all roles.
