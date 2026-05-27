# OpsCore — Frontend Status

## Overview

OpsCore is an MVP web application for operational incident management.

The product helps teams replace informal incident tracking through WhatsApp, paper forms, or isolated spreadsheets with a centralized workflow for:

- Registering incidents.
- Tracking incident status.
- Assigning technical owners.
- Recording applied solutions.
- Preserving traceability.
- Building an initial base for operational metrics.

The frontend is integrated with the real Django REST Framework backend deployed on Render. In production, browser requests go through a Next.js proxy hosted by the frontend app.

---

## Current MVP Status

The MVP currently supports the main operational flow:

```txt
A user logs in with real authentication.
An operator creates an incident.
The incident appears in list and detail views.
A supervisor assigns a technician.
The assigned technician resolves/closes the incident.
The final state persists in the backend.
Supervisor / Manager reviews traceability.
```

Current status:

- Frontend integrated with the real backend.
- Production login working on desktop.
- Production login working on mobile.
- Authentication handled with HttpOnly cookies.
- Next.js proxy implemented at `/api/backend/*`.
- Browser no longer calls Render directly in production.
- Private routes protected.
- Sidebar filtered by user role on desktop.
- Mobile/tablet navigation handled by hamburger drawer.
- Pages visually protected by user role.
- Incident creation, listing, detail, assignment, and resolution connected to the real API.
- Supervisor technician assignment is working.
- Old mock/local incident storage removed from the main flow.
- Password visibility toggle added to login form.
- Branding/favicon updated.

---

## Recent Production Fixes

- Added Next.js backend proxy at `/api/backend/*`.
- Updated auth requests to use same-origin proxy requests.
- Fixed mobile login issues caused by cross-site cookies between Vercel and Render.
- Added responsive mobile/tablet hamburger navigation.
- Preserved desktop sidebar navigation.
- Fixed mobile/tablet layout overflow.
- Added password visibility toggle in login form.
- Updated navbar branding and favicon.

---

## Technical Stack

### Frontend

- Next.js App Router.
- React.
- JavaScript.
- Tailwind CSS v4.
- Vercel deployment.
- Reusable components.
- Route guards.
- Role-based UI guards.
- Next.js Route Handler proxy.
- Loading, error, and empty states.

### Backend

- Django REST Framework.
- Render deployment.
- HttpOnly cookie authentication.
- Role-based permissions.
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
→ Next.js route handler
→ Render Django REST API
```

This avoids cross-site cookie issues in mobile browsers and embedded webviews.

---

## Authentication

Authentication works through HttpOnly cookies managed by the backend and proxied through the frontend domain.

The frontend:

- Uses `credentials: "include"`.
- Does not store access or refresh tokens in localStorage.
- Does not send `Authorization: Bearer`.
- Validates the active session with `GET /api/backend/auth/me`.
- Caches only non-sensitive user data for UI rendering.

Browser-facing auth endpoints:

```txt
POST /api/backend/auth/login
POST /api/backend/auth/logout
GET  /api/backend/auth/me
```

---

## Roles

Expected role flow:

```txt
operator   → creates/reports incidents
supervisor → assigns technicians and reviews reports
technician → resolves assigned incidents
manager    → general access, reports, and assignment
admin      → full or extended access
```

Backend remains the source of truth for authorization.

---

## Role-Based Navigation

Desktop:

```txt
Sidebar visible at lg and above.
```

Mobile/tablet:

```txt
Sidebar hidden below lg.
Hamburger drawer available from Navbar.
Drawer shows user, role, role-based links and logout.
```

Expected visibility:

```txt
operator   → Dashboard, Incidents, Report incident
supervisor → Dashboard, Incidents, Reports
technician → Dashboard, Incidents
manager    → Dashboard, Incidents, Reports
admin      → Dashboard, Incidents, Report incident, Reports
```

---

## Protected Routes

Private routes:

```txt
/dashboard
/incidents
/incidents/[id]
/incidents/new
/reports
```

Expected behavior:

- Without session: redirect to `/`.
- With valid session: access allowed according to role.
- Session validation is performed through `/api/backend/auth/me`.

---

## Integrated Endpoints

### Auth

```txt
POST /api/backend/auth/login
POST /api/backend/auth/logout
GET  /api/backend/auth/me
```

### Incidents / Reports

```txt
GET    /api/backend/reportes
POST   /api/backend/reportes
GET    /api/backend/reportes/<id>
PATCH  /api/backend/reportes/<id>/asignar
PATCH  /api/backend/reportes/<id>/resolver
GET    /api/backend/reportes/dashboard
```

### Catalogs

```txt
GET /api/backend/areas
GET /api/backend/tipos-incidente
GET /api/backend/causas-raiz
GET /api/backend/usuarios/tecnicos
```

> Important: the technician selector must use `/api/backend/usuarios/tecnicos`, not the generic users endpoint.

---

## Demo Flow

Recommended flow:

```txt
Login as operator
→ Create incident
→ View incident list
→ Open incident detail
→ Logout

Login as supervisor
→ Assign technician
→ Confirm assigned technician and in-progress status
→ Logout

Login as technician
→ Resolve incident
→ View closed incident
→ Logout

Login as supervisor or manager
→ Review dashboard/reports
→ Review traceability
```

---

## QA Must Validate

```txt
POST /api/backend/auth/login
GET  /api/backend/auth/me
GET  /api/backend/usuarios/tecnicos
PATCH /api/backend/reportes/<id>/asignar
PATCH /api/backend/reportes/<id>/resolver
```

Expected assignment behavior:

- Supervisor can load technicians.
- Supervisor can assign a technician.
- Manager can assign a technician.
- Operator cannot assign a technician.
- Technician cannot assign a technician.
- Assigned technician persists after reload.
- Assigned incident can be resolved by the technician.

---

## Pending Frontend Items

- Run full QA with all roles.
- Fix bugs detected during QA.
- Validate dashboard/reports with enough real data.
- Confirm mobile/tablet navigation after every production deploy.

---

## Pending Backend/Product Items

- Confirm valid test credentials for all roles.
- Confirm final rules for manager and admin.
- Confirm incident visibility rules by area/role.
- Confirm whether technicians can only resolve assigned incidents.
- Confirm whether operators can only see their own incidents or all incidents.
- Confirm final use of `/api/reportes/dashboard/`.

---

## MVP Approval Criteria

The MVP is ready for demo when:

- Login works in production desktop.
- Login works in production mobile.
- Operator can create an incident.
- Incident appears in list.
- Detail view loads correctly.
- Supervisor can assign a technician.
- Assigned technician can resolve the incident.
- Incident is closed and persisted.
- Dashboard/reports load without critical errors.
- Private routes are protected.
- Navigation respects roles.
- No CORS errors appear.
- Browser requests use `/api/backend/*`.
- Tokens are not stored in localStorage.
