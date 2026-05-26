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

The frontend is integrated with the Django REST Framework backend deployed on Render, and the frontend deployment is handled through Vercel.

---

## Functional MVP Flow

### 1. Operator Incident Creation

Operators can create operational incident reports from the frontend.

The incident creation form sends data to the real backend endpoint:

```txt
POST /api/reportes/
```

The submitted incident can include:

- Title
- Description
- Area
- Incident type
- Priority
- Shift
- Location / sector

After creation, the incident is persisted in the backend database and becomes visible according to the authenticated user's role and permissions.

---

### 2. Supervisor Technician Assignment

Supervisors can view incidents and assign an active technician to a selected incident.

The technician selector uses the dedicated backend endpoint for available technicians:

```txt
GET /api/usuarios/tecnicos/
```

This endpoint must be used instead of the generic users endpoint:

```txt
GET /api/usuarios/
```

The generic users endpoint is restricted and should not be used by the assignment UI.

The assignment action sends the selected technician ID to the backend:

```txt
PATCH /api/reportes/:id/asignar/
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

The resolution action uses the real backend endpoint:

```txt
PATCH /api/reportes/:id/resolver/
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

- Current status
- Reporter
- Assigned technician
- Assignment date
- Resolution date
- Resolution note
- History entries
- Related backend metadata

This allows supervisors and managers to review the lifecycle of each operational incident.

---

## Role-Based Behavior

| Role | Expected behavior |
|---|---|
| Operator | Can create incident reports |
| Supervisor | Can view incidents and assign technicians |
| Technician | Can resolve assigned incidents |
| Manager | Can review operational data and access management views |

---

## Backend Integration Summary

The frontend consumes the real backend API through the `NEXT_PUBLIC_API_URL` environment variable.

Expected production API base URL:

```txt
https://s04-26-equipo-19-web-app-development.onrender.com/api
```

Main integrated endpoints:

```txt
POST /api/auth/login/
POST /api/auth/logout/
GET /api/auth/me/

GET /api/reportes/
POST /api/reportes/
GET /api/reportes/:id/
PATCH /api/reportes/:id/asignar/
PATCH /api/reportes/:id/resolver/

GET /api/usuarios/tecnicos/
GET /api/tipos-incidente/
GET /api/areas/
GET /api/causas-raiz/
```

---

## Frontend Integration Notes

Frontend API calls are centralized in:

```txt
frontend/src/lib/api.js
```

Important implementation details:

- The main incident lifecycle uses real backend endpoints.
- The technician selector must call `/api/usuarios/tecnicos/`.
- The assignment request must send the backend field `asignado_a`.
- The frontend should not filter all users client-side to find technicians.
- The generic `/api/usuarios/` endpoint should not be used for supervisor technician assignment.
- The UI should show controlled errors for unauthorized actions.

---

## Deployment Status

The frontend is deployed on Vercel.

The backend is deployed on Render.

Before validating the production deployment, confirm that:

- The latest frontend changes are merged into the production branch.
- The latest backend changes are deployed on Render.
- `NEXT_PUBLIC_API_URL` is configured in Vercel Production.
- Backend CORS allows the production Vercel domain.
- Demo/test users exist for each role.
- The full MVP flow works after a page reload.

---

## QA Scope

QA should validate the following scenarios.

### Authentication

- User can log in with valid credentials.
- Invalid credentials show a clear error.
- Authenticated user remains recognized after page navigation.
- Logout clears the session.
- Unauthorized users cannot access protected views.

### Operator Flow

- Operator can create a new incident.
- Created incident appears in the incident list.
- Created incident persists after reload.

### Supervisor Flow

- Supervisor can view incidents.
- Supervisor can load available technicians.
- Supervisor can assign a technician.
- Assigned incident changes to in-progress state.
- Assigned technician persists after reload.
- Supervisor does not receive `403 Forbidden` when loading technicians from `/api/usuarios/tecnicos/`.

### Technician Flow

- Technician can access assigned incidents.
- Technician can resolve an assigned incident.
- Resolution note persists after reload.
- Incident status updates correctly after resolution.

### Permission Checks

- Operator cannot assign technicians.
- Technician cannot assign technicians.
- Supervisor can assign technicians.
- Manager can assign technicians.
- Restricted actions return controlled UI errors.

### Production Smoke Test

After production deployment, QA should validate:

- Login works.
- Incident creation works.
- Technician assignment works.
- Incident resolution works.
- Data persists after reload.
- No visible mock/demo text appears in the UI.
- No critical request fails in the browser Network tab.

---

## Known Technical Notes

- The project uses Next.js App Router.
- The frontend uses JavaScript and Tailwind CSS v4.
- The frontend should keep Server Components by default when possible.
- Client Components should be limited to interactive UI pieces.
- Authentication relies on backend-managed session/cookie behavior.
- Local mock data should not be used for the main incident lifecycle.
- The production MVP should be validated with the same API base URL used by Vercel Production.

---

## Current MVP Conclusion

The project is ready for production-level QA validation as an MVP, assuming the latest frontend and backend commits are deployed successfully.

The product should be considered functionally ready when the following cycle is verified in production:

```txt
Create incident → Assign technician → Resolve incident → Review traceability
```
