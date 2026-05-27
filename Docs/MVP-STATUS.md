# OpsCore MVP Status

## Current Status

OpsCore currently has its main operational workflow connected to the real backend API.

The core MVP cycle is functional:

```txt
Operator creates an incident
Supervisor assigns a technician
Technician resolves the incident
Supervisor / Manager reviews operational traceability
```

The frontend is deployed on Vercel. The backend is deployed on Render. Production browser requests are routed through a Next.js proxy at `/api/backend/*` to avoid mobile cross-site cookie issues.

---

## Production Validation Status

Validated in production:

- Login works on desktop.
- Login works on mobile.
- Responsive layout works on mobile/tablet.
- Sidebar is hidden below desktop breakpoint.
- Mobile/tablet navigation is available through hamburger drawer.
- Password visibility toggle works in login form.
- Navbar branding and favicon are updated.
- Frontend API requests go through `/api/backend/*`.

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

Required Vercel variables:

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

The browser should not call Render directly.

---

## Functional MVP Flow

### 1. Operator Incident Creation

Operators can create operational incident reports from the frontend.

Browser-facing endpoint:

```txt
POST /api/backend/reportes
```

Backend endpoint:

```txt
POST /api/reportes/
```

After creation, the incident is persisted in the backend database and becomes visible according to the authenticated user's role and permissions.

---

### 2. Supervisor Technician Assignment

Supervisors can view incidents and assign an active technician to a selected incident.

The technician selector uses:

```txt
GET /api/backend/usuarios/tecnicos
```

The proxy forwards to:

```txt
GET /api/usuarios/tecnicos/
```

The assignment action uses:

```txt
PATCH /api/backend/reportes/:id/asignar
```

Expected request body:

```json
{
  "asignado_a": 4
}
```

After a successful assignment:

- The incident receives the selected technician as responsible.
- The incident moves to the in-progress state.
- The assignment is persisted in the backend.
- The incident detail reflects the updated responsible technician and status after reload.

---

### 3. Technician Incident Resolution

Technicians can access assigned incidents and register the applied solution.

Resolution endpoint:

```txt
PATCH /api/backend/reportes/:id/resolver
```

Expected request body:

```json
{
  "solucion": "Technical resolution note."
}
```

After resolution:

- The incident status is updated as resolved/closed.
- The resolution note is persisted.
- The resolution date is stored when provided by the backend.
- The incident detail reflects the final state after reload.

---

### 4. Traceability

The MVP supports basic operational traceability across the incident lifecycle.

The incident detail can display:

- Current status.
- Reporter.
- Assigned technician.
- Assignment date.
- Resolution date.
- Resolution note.
- History entries.
- Related backend metadata.

---

## Role-Based Behavior

| Role | Expected behavior |
|---|---|
| Operator | Can create incident reports |
| Supervisor | Can view incidents and assign technicians |
| Technician | Can resolve assigned incidents |
| Manager | Can review operational data and assign technicians |
| Admin | Extended or full access according to backend permissions |

---

## Responsive Behavior

Desktop:

- Sidebar is visible.
- Navbar shows brand and desktop actions.

Mobile/tablet:

- Sidebar is hidden.
- Navbar shows hamburger menu.
- Drawer shows authenticated user, role-based links and logout.
- No horizontal overflow should appear.

---

## QA Scope

QA should validate:

- Login desktop.
- Login mobile.
- Password show/hide toggle.
- Mobile/tablet hamburger navigation.
- Operator incident creation.
- Supervisor technician assignment.
- Technician incident resolution.
- Persistence after page reload.
- Dashboard and reports.
- Browser requests through `/api/backend/*`.
- No direct browser requests to Render.

---

## Current MVP Conclusion

The project is ready for production-level QA validation as an MVP, assuming the latest frontend and backend commits are deployed successfully.

The product should be considered functionally ready when the following cycle is verified in production:

```txt
Create incident → Assign technician → Resolve incident → Review traceability
```
