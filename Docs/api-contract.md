# OpsCore API Contract

## Purpose

This document defines the API contract currently used by the OpsCore MVP.

The frontend is integrated with the Django REST Framework backend deployed on Render. In production, browser requests must go through the Next.js same-origin proxy before reaching the backend.

---

## Current MVP Scope

The implemented MVP supports:

- Real authentication with backend-managed HttpOnly cookies.
- Private route protection.
- Role-based redirects, navigation and UI guards.
- Incident creation, listing, detail, assignment and resolution.
- Technician catalog for assignment.
- Catalogs for areas and incident types.
- Resolution time display using `fecha_resolucion` / `tiempo_resolucion`.
- Manager dashboard metrics derived from incident data.
- Internal frontend alerts for supervisor and technician workflows.
- Mobile/tablet navigation through a hamburger drawer.

Validated core flow:

```txt
Operator creates an incident
Supervisor receives an internal alert and assigns a technician
Technician receives an internal alert and resolves the incident
Manager reviews weekly operational metrics
```

Out of scope for this API contract:

- Public user registration.
- Password reset.
- Push/email/realtime notifications.
- Full backend notification persistence.
- Root cause selection during resolution until backend data is available.
- Advanced analytics beyond the MVP dashboard/report views.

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

The proxy forwards requests server-side to the Django REST API on Render:

```txt
https://s04-26-equipo-19-web-app-development.onrender.com/api
```

Required server-only variable:

```env
BACKEND_API_URL=https://s04-26-equipo-19-web-app-development.onrender.com/api
```

### Important

`NEXT_PUBLIC_API_URL` must not point directly to Render in production.

```env
# Wrong
NEXT_PUBLIC_API_URL=https://s04-26-equipo-19-web-app-development.onrender.com/api

# Correct
NEXT_PUBLIC_API_URL=/api/backend
```

Proxy route:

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

This avoids cross-site cookie issues in mobile browsers and embedded WebViews.

---

## Authentication

OpsCore uses backend-managed HttpOnly cookies.

Frontend rules:

- Use `credentials: "include"` in authenticated requests.
- Do not store access tokens in `localStorage`.
- Do not store refresh tokens in `localStorage`.
- Do not send `Authorization: Bearer` from the frontend.
- Validate session state through `GET /api/backend/auth/me`.
- Cache only non-sensitive user data for UI rendering.

### Login

```http
POST /api/backend/auth/login
```

Backend target:

```http
POST /api/auth/login/
```

Body:

```json
{
  "email": "user@example.com",
  "password": "password"
}
```

Expected behavior:

- Backend validates credentials.
- Backend sets HttpOnly cookies.
- Frontend calls `/api/backend/auth/me`.
- Frontend redirects by role.

### Logout

```http
POST /api/backend/auth/logout
```

Backend target:

```http
POST /api/auth/logout/
```

Expected behavior:

- Backend invalidates session/cookies.
- Frontend clears cached non-sensitive user data.
- User returns to `/`.

### Current user

```http
GET /api/backend/auth/me
```

Backend target:

```http
GET /api/auth/me/
```

Expected behavior:

- Returns authenticated user when cookies are valid.
- Returns `401` or `403` when there is no active session.

Expected user shape consumed by frontend:

```txt
id
name / nombre / username
email
role / rol
areaId / area
areaName / area_nombre
```

---

## Roles and Frontend Access Matrix

Expected backend role values:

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

Default route after login:

| Role | Default route |
| --- | --- |
| operador | `/incidents/new` |
| supervisor | `/incidents` |
| tecnico | `/incidents` |
| manager | `/dashboard` |
| admin | `/dashboard` |

Frontend route visibility:

| Route | operador | supervisor | tecnico | manager | admin |
| --- | --- | --- | --- | --- | --- |
| `/incidents/new` | Yes | No | No | No | Yes |
| `/dashboard` | No | Yes | Yes | Yes | Yes |
| `/incidents` | No | Yes | Yes | Yes | Yes |
| `/incidents/<id>` | No | Yes | Assigned only in UI | Yes | Yes |
| `/reports` | No | No | No | Yes | Yes |

Action permissions:

| Action | Allowed roles |
| --- | --- |
| Create incident | operador, admin |
| Assign technician | supervisor, admin |
| Resolve incident | assigned tecnico, admin |
| View manager metrics | manager, admin |

Important:

```txt
Frontend guards are UX protection.
Backend must remain the source of truth for real authorization.
```

---

## API Conventions

- Backend resources use Spanish endpoint names such as `reportes`, `usuarios`, `areas`.
- JSON fields are mostly `snake_case`.
- Frontend maps backend fields and values in `frontend/src/lib/api.js`.
- Frontend authentication mapping lives in `frontend/src/lib/authApi.js`.
- IDs are numeric in current backend responses.
- Date values are ISO strings returned by backend.

---

## Main Resources

### Reporte / Incident

Relevant backend fields consumed by the frontend:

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
reportado_por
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

Frontend normalized fields commonly used by UI:

```txt
id
title
description
area
type
priority
status
shift
location
reportedBy
assignedTo
assignedToId
createdAt
assignedAt
resolvedAt
resolutionTime
resolutionNote
rootCause
history
raw
```

### Usuario / Technician

Relevant fields consumed by frontend:

```txt
id
nombre
email
rol
area
activo
```

The technician selector must use:

```http
GET /api/backend/usuarios/tecnicos
```

Backend target:

```http
GET /api/usuarios/tecnicos/
```

Do not use the general users endpoint for the assignment selector.

---

## Incidents / Reports Endpoints

### List reports

```http
GET /api/backend/reportes
```

Backend target:

```http
GET /api/reportes/
```

Expected frontend roles:

```txt
supervisor
tecnico
manager
admin
```

Notes:

- Supervisor and manager can see global operational traceability in the UI.
- Technician visibility is filtered in the frontend to assigned incidents.
- Backend should also enforce final visibility rules.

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

Body:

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

Expected behavior:

- Report is created as `abierto`.
- Reporter is inferred by backend from the authenticated session.
- Technician assignment should remain empty until supervisor assigns one.

### Get report detail

```http
GET /api/backend/reportes/<id>
```

Backend target:

```http
GET /api/reportes/<id>/
```

Expected frontend roles:

```txt
supervisor
tecnico asignado
manager
admin
```

Notes:

- Detail responses are used to read full history and resolution timing.
- Detail responses may include fields not present in the list response.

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
admin
```

Body:

```json
{
  "asignado_a": 5
}
```

Expected behavior:

- Selected technician is assigned.
- Report status changes to `en_proceso` or equivalent backend status.
- Assignment persists after reload.
- Closed incidents should not accept new assignment.

### Resolve report

```http
PATCH /api/backend/reportes/<id>/resolver
```

Backend target:

```http
PATCH /api/reportes/<id>/resolver/
```

Expected roles:

```txt
tecnico asignado
admin
```

Body:

```json
{
  "solucion": "Se revisó el equipo, se reemplazó la pieza dañada y se verificó funcionamiento."
}
```

Expected behavior:

- Report status changes to closed/resolved.
- Solution is stored.
- Resolution date is stored.
- Resolution duration is available through `fecha_resolucion` and/or `tiempo_resolucion`.
- Final state persists after reload.

---

## Catalog Endpoints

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

Current status:

```txt
Endpoint exists and returns 200.
Production catalog may currently return [].
Frontend is prepared to read root cause data when backend provides it.
```

Root cause is not currently required in the frontend resolution form.

### Active technicians

```http
GET /api/backend/usuarios/tecnicos
```

Backend target:

```http
GET /api/usuarios/tecnicos/
```

---

## Dashboard and Metrics

The frontend currently derives dashboard metrics from incident data.

Used data:

```txt
GET /api/backend/reportes
GET /api/backend/reportes/<id> for closed incidents missing resolution timing
```

Metrics currently shown:

- Total visible incidents.
- Open incidents.
- In-progress incidents.
- Closed incidents.
- Internal workflow alerts.
- Weekly manager summary.
- Average resolution time.
- Grouping by area.
- Grouping by incident type.
- Grouping by root cause when data exists.

Optional backend endpoint:

```http
GET /api/backend/reportes/dashboard
```

Backend target:

```http
GET /api/reportes/dashboard/
```

Current expectation:

```txt
This endpoint may complement future analytics, but the MVP frontend does not depend on it for the main workflow.
```

---

## Internal Alerts

Current MVP alerts are frontend-derived, not backend-persisted notifications.

Supervisor alert rule:

```txt
Open incident → requires supervisor attention / assignment
```

Technician alert rule:

```txt
Assigned to current technician and not resolved → pending work
```

Out of scope for current MVP:

- Push notifications.
- Email notifications.
- WebSocket/realtime delivery.
- Backend read/unread notification state.
- Notification persistence per user.

---

## Value Mapping

### Priority

| Backend | Frontend |
| --- | --- |
| `baja` | Baja |
| `media` | Media |
| `alta` | Alta |
| `critica` | Crítica |

### Status

| Backend | Frontend |
| --- | --- |
| `abierto` | Abierto |
| `en_proceso` | En proceso |
| `asignado` | En proceso |
| `resuelto` | Cerrado |
| `cerrado` | Cerrado |

### Shift

| Backend | Frontend |
| --- | --- |
| `manana` | Mañana |
| `tarde` | Tarde |
| `noche` | Noche |

---

## Error Handling

Backend may return DRF-style errors:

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

Frontend should extract readable errors from:

```txt
detail
message
first validation field
```

Expected HTTP status codes:

| Status | Meaning |
| --- | --- |
| `200 OK` | Successful GET/PATCH/login/logout depending on endpoint |
| `201 Created` | Successful report creation |
| `400 Bad Request` | Invalid request body or validation error |
| `401 Unauthorized` | Missing or invalid session |
| `403 Forbidden` | Authenticated user without permission |
| `404 Not Found` | Resource not found |
| `500 Server Error` | Unexpected backend error |

---

## QA-Critical Contract Rules

Validate before demo or production QA:

- `POST /api/backend/auth/login` works.
- `GET /api/backend/auth/me` works after login.
- Browser does not call Render directly.
- No access/refresh token is stored in `localStorage`.
- Role redirects work:
  - operador → `/incidents/new`
  - supervisor → `/incidents`
  - tecnico → `/incidents`
  - manager → `/dashboard`
- `POST /api/backend/reportes` creates incidents.
- `GET /api/backend/reportes` lists incidents for allowed roles.
- `GET /api/backend/reportes/<id>` loads detail.
- `GET /api/backend/usuarios/tecnicos` loads active technicians.
- `PATCH /api/backend/reportes/<id>/asignar` assigns technician.
- `PATCH /api/backend/reportes/<id>/resolver` resolves incident.
- Resolution timing is visible after closing incidents.
- Manager dashboard shows weekly summary metrics.

---

## Open Items

Backend/product confirmation still recommended for:

1. Final backend enforcement of incident visibility by role.
2. Whether technicians are restricted server-side to assigned incidents only.
3. Preventing assignment changes on closed incidents server-side.
4. Root cause catalog loading and persistence during resolution.
5. Whether `/api/reportes/dashboard/` will replace or complement frontend-derived metrics.
6. Final sanitized test accounts for internal QA only.
