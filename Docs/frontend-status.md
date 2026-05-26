# OpsCore — Documentation Update

## Overview

OpsCore is an MVP web application for operational incident management.

The product helps teams replace informal incident tracking through WhatsApp, paper forms, or isolated spreadsheets with a centralized workflow for:

- Registering incidents.
- Tracking incident status.
- Assigning technical owners.
- Recording applied solutions.
- Preserving traceability.
- Building an initial base for operational metrics.

The frontend is integrated with the real Django REST Framework backend deployed on Render, and the main MVP flow is functional.

---

## Current MVP Status

The MVP currently supports the main operational flow:

```txt
A user logs in with real authentication.
An operator creates an incident.
The incident appears in the list and detail views.
A supervisor assigns a technician.
The assigned technician resolves/closes the incident.
The final state persists in the backend.
Dashboard and reports show operational information.
```

Current status:

- Frontend integrated with the real backend.
- Login working locally and from Vercel Preview.
- Authentication handled with HttpOnly cookies.
- CORS issues resolved.
- Private routes protected.
- Sidebar filtered by user role.
- Pages visually protected by user role.
- Incident creation, listing, detail, assignment, and resolution connected to the real API.
- Supervisor technician assignment is working.
- Old mock/local incident storage removed.
- QA checklist and demo script documented in the repository.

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
- Loading, error, and empty states.

### Backend

- Django REST Framework.
- Render deployment.
- HttpOnly cookie authentication.
- Role-based permissions.
- Real incident persistence.

---

## Repository

```txt
https://github.com/No-Country-simulation/S04-26-Equipo-19-Web-App-Development
```

Main structure:

```txt
frontend/
  src/
    app/
    components/
      auth/
      dashboard/
      incidents/
      layout/
      reports/
      ui/
    constants/
    hooks/
    lib/

Backend/
Docs/
```

Internal documentation:

```txt
Docs/frontend-qa-checklist.md
Docs/frontend-status.md
Docs/demo-script.md
```

---

## Deployment

Backend API:

```txt
https://s04-26-equipo-19-web-app-development.onrender.com/api
```

Frontend:

```txt
Vercel Preview / Production
```

Expected frontend environment variable:

```txt
NEXT_PUBLIC_API_URL=https://s04-26-equipo-19-web-app-development.onrender.com/api
```

---

## Authentication

Authentication works through HttpOnly cookies managed by the backend.

The frontend:

- Uses `credentials: "include"`.
- Does not store access or refresh tokens in localStorage.
- Does not send `Authorization: Bearer`.
- Validates the active session with `GET /api/auth/me/`.
- Caches only non-sensitive user data for UI rendering.

Auth endpoints:

```txt
POST /api/auth/login/
POST /api/auth/logout/
POST /api/auth/token/refresh/
GET  /api/auth/me/
```

---

## Roles

Expected role flow:

```txt
operator   → creates/reports incidents
supervisor → assigns technicians and reviews reports
technician → resolves assigned incidents
manager    → general access, reports, and assignment
admin      → full access
```

---

## Role-Based Navigation

Sidebar navigation changes according to the authenticated user role.

```txt
operator   → Dashboard, Incidents, Report incident
supervisor → Dashboard, Incidents, Reports
technician → Dashboard, Incidents
manager    → Dashboard, Incidents, Reports
admin      → Dashboard, Incidents, Report incident, Reports
```

This is UX-level protection. Backend authorization remains the source of truth.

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
- With valid session: access allowed.
- Session validation is performed through `/api/auth/me/`.

---

## Role-Based Page Access

Some pages are visually protected by role:

```txt
/incidents/new → operator, admin
/reports       → supervisor, manager, admin
```

If a user manually enters a page not allowed for their role, the UI displays an access-not-available state.

---

## Integrated Endpoints

### Auth

```txt
POST /api/auth/login/
POST /api/auth/logout/
POST /api/auth/token/refresh/
GET  /api/auth/me/
```

### Incidents / Reports

```txt
GET    /api/reportes/
POST   /api/reportes/
GET    /api/reportes/<id>/
PATCH  /api/reportes/<id>/asignar/
PATCH  /api/reportes/<id>/resolver/
GET    /api/reportes/<id>/adjuntos/
GET    /api/reportes/dashboard/
```

### Catalogs

```txt
GET /api/areas/
GET /api/tipos-incidente/
GET /api/causas-raiz/
GET /api/usuarios/tecnicos/
```

> Important: the technician selector must use `GET /api/usuarios/tecnicos/`, not `GET /api/usuarios/`.

---

## Implemented Flow

### 1. Login

The backend validates credentials, sets HttpOnly cookies, and the frontend validates the session through `/api/auth/me/`.

Expected endpoints:

```txt
POST /api/auth/login/
GET  /api/auth/me/
```

---

### 2. Incident Creation

Expected roles:

```txt
operator
admin
```

Endpoint:

```txt
POST /api/reportes/
```

The form loads real incident types from:

```txt
GET /api/tipos-incidente/
```

Incident creation no longer uses mock data or local persistence.

---

### 3. Incident List

Endpoint:

```txt
GET /api/reportes/
```

The list displays real backend incidents adapted for the UI.

---

### 4. Incident Detail

Endpoint:

```txt
GET /api/reportes/<id>/
```

The detail view displays:

- Description.
- Area.
- Type.
- Priority.
- Status.
- Shift.
- Location.
- Dates.
- Reporter.
- Assigned technician.
- History.
- Files.
- Applied solution when available.

---

### 5. Technician Assignment

The supervisor and manager can assign technicians through the real backend flow.

Technicians are loaded from the dedicated technicians endpoint:

```txt
GET /api/usuarios/tecnicos/
```

Assignment endpoint:

```txt
PATCH /api/reportes/<id>/asignar/
```

Expected body:

```json
{
  "asignado_a": 5
}
```

Expected roles:

```txt
supervisor
manager
admin
```

Expected result:

- The selected technician is assigned to the incident.
- The incident changes to an in-progress state.
- The assigned technician persists after reload.
- The detail view displays the assigned technician.
- The history/traceability reflects the assignment when returned by the backend.

---

### 6. Incident Resolution

Endpoint:

```txt
PATCH /api/reportes/<id>/resolver/
```

Expected body:

```json
{
  "solucion": "Description of the applied solution."
}
```

Expected role:

```txt
assigned technician
```

Expected result:

- Status changes to closed/resolved.
- Solution is saved.
- Resolution date is registered.
- The change persists in list and detail views.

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

Suggested demo incident:

```txt
Title: Conveyor belt failure
Description: The belt stopped during the production line and requires technical inspection.
Area: Production
Type: Mechanical failure
Priority: High
Shift: Morning
Location: Line 2, packaging sector
```

Suggested solution:

```txt
The conveyor belt was inspected, the stop sensor was adjusted, and operation was verified during the shift.
```

---

## QA

A QA checklist exists at:

```txt
Docs/frontend-qa-checklist.md
```

It covers:

- Login/logout.
- Route protection.
- Role-based navigation.
- Incident creation.
- Incident list and detail.
- Supervisor technician assignment.
- Technician resolution.
- Dashboard and reports.
- UI states.
- Basic accessibility.
- DevTools Network.
- Cookies and storage.
- Responsive checks.
- Full demo flow.

### QA must validate

```txt
GET /api/usuarios/tecnicos/
PATCH /api/reportes/<id>/asignar/
PATCH /api/reportes/<id>/resolver/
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

## Cleanup Completed

The old mock/local flow was removed:

- Local incident persistence.
- Mock incident data.
- Mock technician list.
- Obsolete imports related to `incidentStorage`.

Current state:

- The main flow depends on the real backend.
- Incident persistence happens in the backend.
- Technicians are loaded from real backend users through `/api/usuarios/tecnicos/`.

---

## Pending Frontend Items

- Run full QA with all roles.
- Fix bugs detected during QA.
- Review final responsive details.
- Review final user-facing copy.
- Validate dashboard/reports with enough real data.
- Evaluate whether dashboard should consume `/api/reportes/dashboard/` if it is not already fully integrated.

---

## Pending Backend Items

- Confirm valid test credentials for all roles.
- Confirm final rules for manager and admin.
- Confirm incident visibility rules by area/role.
- Confirm whether technicians can only resolve assigned incidents.
- Confirm whether operators can only see their own incidents or all incidents.
- Confirm final use of `/api/reportes/dashboard/`.

> Supervisor technician assignment is no longer listed as pending because the current cycle has been validated.

---

## Known Risks

- Render may take longer to respond if the service is asleep.
- Invalid or outdated test credentials can block login validation.
- If there is little data, dashboard/reports may show limited metrics.
- Production QA should be treated as final validation, not as a place to introduce new features.

---

## MVP Approval Criteria

The MVP is ready for demo when:

- Login works in Vercel Preview or Production.
- Operator can create an incident.
- Incident appears in the list.
- Detail view loads correctly.
- Supervisor can assign a technician.
- Manager can assign a technician.
- Assigned technician can resolve the incident.
- Incident is closed and persisted.
- Dashboard/reports load without errors.
- Private routes are protected.
- Navigation respects roles.
- There are no CORS errors.
- Tokens are not stored in localStorage.
- The full cycle works after page reload.

Validated core cycle:

```txt
Operator creates incident
→ Supervisor assigns technician
→ Technician resolves incident
→ Supervisor / Manager reviews traceability
```

---

## Final Status

The MVP is in a functional state.

The main operational workflow is connected to the real backend and ready for QA validation in the final deployed environment.

Complete technical documentation is available in the repository under the `Docs/` folder.
