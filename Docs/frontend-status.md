# OpsCore — Frontend Status

## Overview

OpsCore is an MVP web application for operational incident management.

It replaces informal incident tracking through WhatsApp, paper forms or spreadsheets with a centralized flow for:

- Reporting incidents.
- Assigning responsible technicians.
- Tracking status.
- Recording applied solutions.
- Preserving traceability.
- Reviewing operational metrics.

The frontend is integrated with the real Django REST Framework backend deployed on Render. In production, browser requests go through the Next.js proxy at `/api/backend/*`.

---

## Current MVP Status

OpsCore is currently production-deployed and supports the main MVP workflow:

```txt
Operator creates incident
→ Supervisor receives internal alert and assigns technician
→ Technician receives assignment alert and resolves incident
→ Manager reviews dashboard metrics and traceability
```

Implemented and validated:

- Real authentication with HttpOnly cookies.
- Same-origin Next.js proxy for backend requests.
- Production login working on desktop and mobile.
- Role-based redirects after login.
- Role-based desktop and mobile navigation.
- Private route protection.
- Incident creation connected to backend.
- Incident list and detail connected to backend.
- Technician assignment connected to backend.
- Incident resolution connected to backend.
- Internal MVP alerts for supervisor and technician.
- Resolution time display when backend provides timing data.
- Weekly manager summary in dashboard.
- Navigation and actions restricted by role.
- Password visibility toggle.
- Responsive mobile/tablet hamburger navigation.
- Updated branding and favicon.

---

## Technical Stack

### Frontend

- Next.js App Router.
- React.
- JavaScript.
- Tailwind CSS v4.
- Vercel deployment.
- Route handlers for proxy.
- Client-side session synchronization.
- Role-based UI guards.
- Reusable loading, error and empty states.

### Backend

- Django REST Framework.
- Render deployment.
- HttpOnly cookie authentication.
- Role-based backend permissions.
- Real incident persistence.

---

## API Access Strategy

Browser-facing API:

```txt
/api/backend
```

Server-side backend target:

```txt
https://s04-26-equipo-19-web-app-development.onrender.com/api
```

Expected frontend environment variables:

```env
NEXT_PUBLIC_API_URL=/api/backend
BACKEND_API_URL=https://s04-26-equipo-19-web-app-development.onrender.com/api
```

Request flow:

```txt
Browser
→ Vercel frontend domain
→ /api/backend/*
→ Next.js Route Handler
→ Render Django REST API
```

The browser should not call Render directly in production.

---

## Authentication Status

Authentication uses backend-managed HttpOnly cookies.

Frontend behavior:

- Uses `credentials: "include"`.
- Validates session with `GET /api/backend/auth/me`.
- Does not store access tokens in `localStorage`.
- Does not store refresh tokens in `localStorage`.
- Does not send `Authorization: Bearer`.
- Caches only non-sensitive user data for UI rendering.

Browser-facing auth endpoints:

```txt
POST /api/backend/auth/login
GET  /api/backend/auth/me
POST /api/backend/auth/logout
```

---

## Role Model

Current MVP roles:

| Role | Main responsibility |
| --- | --- |
| operador | Creates incident reports |
| supervisor | Reviews incidents and assigns technicians |
| tecnico | Resolves assigned incidents |
| manager | Reviews metrics and traceability |
| admin | Optional broad access if available |

---

## Role-Based Redirects

| Role | Redirect |
| --- | --- |
| operador | `/incidents/new` |
| supervisor | `/incidents` |
| tecnico | `/incidents` |
| manager | `/dashboard` |
| admin | `/dashboard` |

---

## Current Role Access

| Feature | operador | supervisor | tecnico | manager | admin |
| --- | :---: | :---: | :---: | :---: | :---: |
| Dashboard | ❌ | ✅ | ✅ | ✅ | ✅ |
| Incident list | ❌ | ✅ | ✅ assigned only | ✅ | ✅ |
| Incident detail | ❌ | ✅ | ✅ assigned only | ✅ read-only | ✅ |
| Create incident | ✅ | ❌ | ❌ | ❌ | ✅ |
| Assign technician | ❌ | ✅ | ❌ | ❌ | ✅ |
| Resolve incident | ❌ | ❌ | ✅ assigned only | ❌ | ✅ |
| Reports | ❌ | ❌ | ❌ | ✅ | ✅ |

Notes:

- Technician visibility is filtered in frontend by assigned incident.
- Manager is read-only for operational incidents in the current MVP.
- Backend authorization remains the source of truth.

---

## Role-Based Navigation

### Desktop

- Sidebar visible at `lg` and above.
- Navbar shows only allowed actions.
- `Nuevo incidente` is visible only for roles that can create incidents.

### Mobile / Tablet

- Sidebar hidden below `lg`.
- Hamburger drawer available from navbar.
- Drawer shows authenticated user, role, allowed navigation and logout.

Expected navigation:

| Role | Visible navigation |
| --- | --- |
| operador | Reportar incidente |
| supervisor | Dashboard, Incidentes |
| tecnico | Dashboard, Incidentes |
| manager | Dashboard, Incidentes, Reportes |
| admin | Dashboard, Incidentes, Reportar incidente, Reportes |

---

## Integrated Features

### Incident creation

- Available to operator/admin.
- Uses real incident type catalog when available.
- Persists reports in backend.
- Initial incident state is expected to be `Abierto`.

### Incident assignment

- Available to supervisor/admin.
- Technician selector uses active technicians endpoint.
- Assignment persists after reload.
- Assigned incident moves to the operational follow-up state.

### Incident resolution

- Available to assigned technician/admin.
- Stores solution note.
- Closed state persists after reload.
- Resolution time displays when backend provides `fecha_resolucion` or `tiempo_resolucion`.

### Internal alerts

MVP alert behavior:

- Supervisor: open incidents requiring review/assignment.
- Technician: assigned incidents pending resolution.

These alerts are internal UI alerts, not push, email or realtime notifications.

### Manager metrics

Dashboard currently supports:

- Created/open/resolved counts.
- Average resolution time when timing data exists.
- Weekly summary.
- Grouping by area, incident type and root cause when available.

Root cause status:

- Frontend is prepared to display root-cause data.
- Backend endpoint exists.
- Catalog may be empty.
- When no data exists, UI correctly shows `Sin causa raíz registrada`.

---

## Main Browser-Facing Endpoints

### Auth

```txt
POST /api/backend/auth/login
GET  /api/backend/auth/me
POST /api/backend/auth/logout
```

### Incidents / Reports

```txt
GET    /api/backend/reportes
POST   /api/backend/reportes
GET    /api/backend/reportes/<id>
PATCH  /api/backend/reportes/<id>/asignar
PATCH  /api/backend/reportes/<id>/resolver
```

### Catalogs

```txt
GET /api/backend/areas
GET /api/backend/tipos-incidente
GET /api/backend/causas-raiz
GET /api/backend/usuarios/tecnicos
```

The technician selector must use:

```txt
GET /api/backend/usuarios/tecnicos
```

---

## Current Production Validation

Validated:

- Login works on desktop.
- Login works on mobile.
- Same-origin proxy works.
- Mobile/tablet hamburger navigation works.
- Role redirects work.
- Role navigation works.
- Operator can create incident.
- Supervisor can assign technician.
- Technician can resolve assigned incident.
- Manager can view dashboard metrics.
- Internal alerts work for supervisor and technician.
- Resolution time appears when backend provides timing data.
- Browser requests use `/api/backend/*`.

---

## Known Limitations / Post-MVP Items

### Backend authorization hardening

Frontend currently applies role-based visibility and action guards. For a real production system, backend must strictly enforce:

- Technician can only access assigned incidents.
- Manager is read-only for operational actions.
- Operator cannot list global incidents.
- Supervisor cannot resolve as technician.

### Root cause

Root-cause analysis is prepared in frontend but depends on backend data:

- Load root-cause catalog.
- Allow root-cause selection during resolution.
- Persist `causa_raiz`.
- Return `causa_raiz_nombre`.

### Notifications

Current alerts are MVP internal alerts. Future improvements may include:

- Persistent notification records.
- Read/unread state in backend.
- Notification bell.
- Polling or realtime updates.
- Optional email alerts.

### Reporting

Future reports may include:

- Area trends.
- Root-cause trends.
- Technician workload.
- Average resolution by area/type.
- Date range filters.

---

## MVP Approval Criteria

The frontend MVP is considered demo-ready when:

- Production login works on desktop and mobile.
- Role redirects are correct.
- Role navigation is correct on desktop and mobile.
- Operator can create incidents.
- Supervisor can assign technicians.
- Technician can resolve assigned incidents.
- Manager can review dashboard metrics.
- Private routes are protected.
- Browser requests use `/api/backend/*`.
- No access/refresh tokens are stored in localStorage.
- No critical CORS or backend errors block the main flow.
