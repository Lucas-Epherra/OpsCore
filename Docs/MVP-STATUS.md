# OpsCore — MVP Status

## Current Status

OpsCore is production-deployed as a functional MVP for operational incident management.

The core workflow is implemented with the real backend API:

```txt
Operator creates incident
→ Supervisor receives internal alert and assigns technician
→ Technician receives assignment alert and resolves incident
→ Manager reviews dashboard metrics and traceability
```

Frontend is deployed on Vercel. Backend is deployed on Render. Production browser requests are routed through the Next.js proxy at `/api/backend/*` to avoid mobile cross-site cookie issues.

---

## MVP Scope

The MVP currently includes:

- Real login with backend-managed HttpOnly cookies.
- Role-based redirects after login.
- Role-based desktop and mobile navigation.
- Private route protection.
- Incident creation.
- Incident list and detail.
- Technician assignment.
- Incident resolution with solution note.
- Internal alerts for supervisor and technician.
- Resolution time display when backend provides timing data.
- Weekly manager summary.
- Basic operational metrics.
- Responsive desktop/mobile layout.

Out of scope for the MVP:

- Public registration.
- Password reset.
- Real push/email notifications.
- Realtime WebSocket notifications.
- Full backend-enforced role/area visibility.
- Complete root-cause workflow.
- Advanced analytics and date-range reports.

---

## Production Validation

Validated in production:

- Login works on desktop.
- Login works on mobile.
- Requests use `/api/backend/*`.
- Browser does not call Render directly.
- HttpOnly cookie flow works through the proxy.
- Password visibility toggle works.
- Responsive navbar and hamburger drawer work.
- Sidebar is hidden below desktop breakpoint.
- Role redirects work.
- Navigation is filtered by role.
- Operator can create incidents.
- Supervisor can assign technician.
- Technician can resolve assigned incidents.
- Manager can review dashboard metrics.
- Internal alerts work for supervisor and technician.
- Resolution time appears when backend provides timing data.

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

Required environment variables:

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

---

## Role Behavior

| Role | Current MVP behavior |
| --- | --- |
| operador | Creates incident reports only |
| supervisor | Views incidents, receives open-incident alerts, assigns technicians |
| tecnico | Views assigned incidents, receives assignment alerts, resolves assigned incidents |
| manager | Reviews dashboard, incident traceability and reports in read-only mode |
| admin | Optional broad access if available |

---

## Route Access

| Route | operador | supervisor | tecnico | manager | admin |
| --- | :---: | :---: | :---: | :---: | :---: |
| `/dashboard` | ❌ | ✅ | ✅ | ✅ | ✅ |
| `/incidents` | ❌ | ✅ | ✅ assigned only | ✅ | ✅ |
| `/incidents/new` | ✅ | ❌ | ❌ | ❌ | ✅ |
| `/incidents/[id]` | ❌ | ✅ | ✅ assigned only | ✅ read-only | ✅ |
| `/reports` | ❌ | ❌ | ❌ | ✅ | ✅ |

---

## Functional Flow

### 1. Operator Incident Creation

Operators can create operational incident reports.

Browser-facing endpoint:

```txt
POST /api/backend/reportes
```

After creation:

- Incident is persisted in backend.
- Initial state is expected to be `Abierto`.
- Supervisor can review it from the incident flow.
- Operator remains limited to the reporting flow.

---

### 2. Supervisor Assignment

Supervisors can view open incidents and assign an active technician.

Technician selector:

```txt
GET /api/backend/usuarios/tecnicos
```

Assignment:

```txt
PATCH /api/backend/reportes/:id/asignar
```

Expected request body:

```json
{
  "asignado_a": 4
}
```

After assignment:

- Assigned technician is persisted.
- Incident moves to an in-progress state.
- Technician receives an internal assignment alert.

---

### 3. Technician Resolution

Assigned technicians can register the applied solution and close incidents.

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

- Incident status becomes closed/resolved.
- Solution note persists.
- Resolution date/time is used when provided by backend.
- Manager metrics can include the resolved incident.

---

### 4. Manager Review

Managers can review operational information without editing incidents.

Manager dashboard includes:

- Created incidents.
- Open incidents.
- Resolved incidents.
- Average resolution time when timing data exists.
- Weekly summary.
- Grouping by area, incident type and root cause when available.

---

## Traceability

Incident detail can display:

- Current status.
- Reporter.
- Assigned technician.
- Creation date.
- Assignment date.
- Resolution date.
- Resolution time.
- Resolution note.
- History entries.
- Related backend metadata.

---

## Alerts

Current alerts are MVP internal UI alerts.

| Role | Alert condition |
| --- | --- |
| supervisor | Open incidents requiring review/assignment |
| tecnico | Assigned incidents pending resolution |

These are not push notifications, emails or realtime events.

---

## Root Cause Status

Root-cause analysis is prepared in the frontend but depends on backend data.

Current status:

- `GET /api/causas-raiz/` exists.
- The catalog may be empty.
- Reports may return `causa_raiz: null`.
- UI correctly shows `Sin causa raíz registrada` when no data exists.

Post-MVP requirement:

- Load root-cause catalog.
- Allow selecting root cause during resolution.
- Persist `causa_raiz`.
- Return `causa_raiz_nombre`.
- Use real root-cause data in manager analytics.

---

## Known Limitations

### Backend authorization

Frontend applies role-based UI guards and filtering, but backend should also enforce:

- Technician only accesses assigned incidents.
- Manager remains read-only for operational actions.
- Operator cannot list global incidents.
- Supervisor cannot resolve as technician.

### Notifications

Current alerts are derived from incident state in the UI.

Future version may include:

- Persistent backend notifications.
- Read/unread state.
- Notification bell.
- Polling or realtime updates.
- Optional email alerts.

### Reporting

Current dashboard is sufficient for MVP. Future reporting could add:

- Date range filters.
- Technician workload.
- Resolution time by area/type.
- Root-cause trends.
- Exportable reports.

---

## QA Scope

Before final demo, validate:

- Desktop login.
- Mobile login.
- Role redirects.
- Role-based navigation.
- Operator incident creation.
- Supervisor assignment.
- Technician resolution.
- Manager dashboard.
- Internal alerts.
- Resolution time.
- Persistence after reload.
- Browser requests through `/api/backend/*`.
- No CORS errors.
- No tokens in localStorage.

---

## MVP Conclusion

OpsCore is functionally ready as an MVP.

It supports the core operational cycle:

```txt
Create incident
→ Assign technician
→ Resolve incident
→ Review traceability and metrics
```

The product is demo-ready for No Country as an MVP. For a real industrial deployment, the next priorities are backend permission hardening, persistent notifications, complete root-cause workflow and richer reporting.
