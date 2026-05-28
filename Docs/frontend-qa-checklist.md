# OpsCore — Frontend QA Checklist

## Purpose

This checklist validates the OpsCore frontend MVP against the current production workflow:

```txt
Operator creates incident
→ Supervisor receives internal alert and assigns technician
→ Technician receives assignment alert and resolves incident
→ Manager reviews dashboard metrics and traceability
```

Scope:

- Real authentication with Django REST Framework.
- HttpOnly cookie session through Next.js proxy.
- Role-based redirects, navigation and route guards.
- Incident creation, listing, detail, assignment and resolution.
- Internal alerts for supervisor and technician.
- Dashboard metrics, weekly manager summary and resolution time.
- Desktop, tablet and mobile navigation.

---

## Test Environments

Validate at least one of:

- Vercel Production.
- Vercel Preview.
- Localhost frontend against Render backend through the Next.js proxy.

Expected frontend variables:

```env
NEXT_PUBLIC_API_URL=/api/backend
BACKEND_API_URL=https://s04-26-equipo-19-web-app-development.onrender.com/api
```

The browser must call:

```txt
/api/backend/*
```

The browser must not call Render directly.

---

## Test Accounts

Use valid team-provided credentials.

Do not commit real passwords.

| Role | Email | Password | Notes |
| --- | --- | --- | --- |
| operador | Team-provided | `***` | Creates incidents |
| supervisor | Team-provided | `***` | Assigns technicians |
| tecnico | Team-provided | `***` | Resolves assigned incidents |
| manager | Team-provided | `***` | Reviews metrics |
| admin | Optional | `***` | Broad access if available |

---

## Pre-QA Sanity Check

- [ ] Frontend loads successfully.
- [ ] Backend on Render responds.
- [ ] Proxy `/api/backend/*` works.
- [ ] No CORS errors.
- [ ] No critical `500` errors during the main flow.
- [ ] `npm run build` passes locally before opening/merging PR.
- [ ] Production deployment finishes successfully after merge to `main`.

---

## 1. Authentication

### Valid Login

For each role:

- [ ] Login request uses `POST /api/backend/auth/login`.
- [ ] Session validation uses `GET /api/backend/auth/me`.
- [ ] Session persists after page refresh.
- [ ] User badge shows correct role.
- [ ] No `access` token is stored in localStorage.
- [ ] No `refresh` token is stored in localStorage.
- [ ] No browser request sends `Authorization: Bearer`.

### Role Redirects

After login:

| Role | Expected redirect |
| --- | --- |
| operador | `/incidents/new` |
| supervisor | `/incidents` |
| tecnico | `/incidents` |
| manager | `/dashboard` |
| admin | `/dashboard` |

Checklist:

- [ ] Operador redirects to `/incidents/new`.
- [ ] Supervisor redirects to `/incidents`.
- [ ] Técnico redirects to `/incidents`.
- [ ] Manager redirects to `/dashboard`.

### Invalid Login

- [ ] Empty email shows local validation.
- [ ] Empty password shows local validation.
- [ ] Invalid email shows local validation.
- [ ] Wrong credentials show controlled error.
- [ ] User remains on login screen.
- [ ] No private route becomes accessible.

### Password Visibility

- [ ] Password is hidden by default.
- [ ] Show/Hide toggle works.
- [ ] Toggle does not clear input value.
- [ ] Toggle is keyboard-accessible.
- [ ] Login works after using the toggle.

### Logout

- [ ] Logout calls `POST /api/backend/auth/logout`.
- [ ] Session UI clears.
- [ ] User returns to `/`.
- [ ] Private routes redirect to `/` after logout.

---

## 2. Route Protection

Validate without session:

| Route | Expected |
| --- | --- |
| `/dashboard` | Redirect/access denied |
| `/incidents` | Redirect/access denied |
| `/incidents/new` | Redirect/access denied |
| `/incidents/1` | Redirect/access denied |
| `/reports` | Redirect/access denied |

Checklist:

- [ ] Private content is not visible before session validation.
- [ ] No infinite loading state.
- [ ] No broken error state.

---

## 3. Role-Based Navigation

Validate both desktop sidebar/navbar and mobile hamburger drawer.

### Operador

- [ ] Sees `Reportar incidente`.
- [ ] Does not see `Dashboard`.
- [ ] Does not see `Incidentes`.
- [ ] Does not see `Reportes`.
- [ ] Does not see global `Nuevo incidente` CTA outside the reporting flow.

### Supervisor

- [ ] Sees `Dashboard`.
- [ ] Sees `Incidentes`.
- [ ] Does not see `Reportar incidente`.
- [ ] Does not see `Reportes`.
- [ ] Can access incident detail.
- [ ] Can assign technician.

### Técnico

- [ ] Sees `Dashboard`.
- [ ] Sees `Incidentes`.
- [ ] Does not see `Reportar incidente`.
- [ ] Does not see `Reportes`.
- [ ] Sees assigned incidents.
- [ ] Does not see unrelated incidents when backend data allows strict filtering.

### Manager

- [ ] Sees `Dashboard`.
- [ ] Sees `Incidentes`.
- [ ] Sees `Reportes`.
- [ ] Does not see `Reportar incidente`.
- [ ] Can review incident detail in read-only mode.
- [ ] Cannot assign technician.
- [ ] Cannot resolve incident.

---

## 4. Mobile / Tablet Navigation

Validate at mobile and tablet widths.

- [ ] Sidebar is hidden below desktop breakpoint.
- [ ] Navbar shows hamburger menu.
- [ ] Drawer opens correctly.
- [ ] Drawer shows authenticated user.
- [ ] Drawer shows active role.
- [ ] Drawer links match role permissions.
- [ ] Drawer allows logout.
- [ ] Drawer closes after navigation.
- [ ] Drawer closes with close button.
- [ ] Drawer closes with Escape on keyboard.
- [ ] No horizontal overflow.

---

## 5. Operator Incident Creation

Required user: `operador`.

Steps:

1. Login as operator.
2. Confirm redirect to `/incidents/new`.
3. Complete the form.
4. Submit incident.

Expected:

- [ ] `GET /api/backend/tipos-incidente` returns `200`.
- [ ] `POST /api/backend/reportes` returns `200` or `201`.
- [ ] Incident persists in backend.
- [ ] Incident starts as `Abierto`.
- [ ] Operator cannot access incident list/dashboard/reports.
- [ ] Form remains usable on mobile.

---

## 6. Supervisor Assignment Flow

Required user: `supervisor`.

Steps:

1. Login as supervisor.
2. Confirm redirect to `/incidents`.
3. Review internal alert for open incidents.
4. Open an incident detail.
5. Assign technician.

Expected:

- [ ] `GET /api/backend/reportes` returns `200`.
- [ ] Internal supervisor alert is visible for open incidents.
- [ ] Detail loads through `GET /api/backend/reportes/<id>`.
- [ ] `GET /api/backend/usuarios/tecnicos` returns active technicians.
- [ ] `PATCH /api/backend/reportes/<id>/asignar` returns `200`.
- [ ] Technician assignment persists after reload.
- [ ] Incident moves to `En proceso` or equivalent mapped state.
- [ ] Supervisor cannot resolve/close the incident.

Negative checks:

- [ ] Operador cannot assign technician.
- [ ] Técnico cannot assign technician.
- [ ] Manager cannot assign technician in current MVP UI.
- [ ] Closed incidents do not show assignment form.

---

## 7. Technician Resolution Flow

Required user: assigned `tecnico`.

Steps:

1. Login as technician.
2. Confirm redirect to `/incidents`.
3. Review assignment alert.
4. Open assigned incident.
5. Register solution.
6. Resolve/close incident.

Expected:

- [ ] Technician sees assigned incidents.
- [ ] Assignment alert shows pending assigned incidents.
- [ ] `PATCH /api/backend/reportes/<id>/resolver` returns `200`.
- [ ] Incident status becomes `Cerrado` or equivalent mapped final state.
- [ ] Solution persists after reload.
- [ ] Resolution time appears in detail when backend provides timing data.
- [ ] Technician cannot create incidents.
- [ ] Technician cannot access reports.

---

## 8. Manager Review Flow

Required user: `manager`.

Steps:

1. Login as manager.
2. Confirm redirect to `/dashboard`.
3. Review dashboard.
4. Review incident list/detail.
5. Open `/reports`.

Expected:

- [ ] Dashboard loads without error.
- [ ] Weekly summary is visible.
- [ ] Created, open, resolved and average resolution metrics render.
- [ ] Incident list/detail are accessible.
- [ ] Manager has read-only operational access.
- [ ] Manager cannot create incidents.
- [ ] Manager cannot assign technicians.
- [ ] Manager cannot resolve incidents.
- [ ] Reports route is accessible.

Root cause note:

- [ ] If backend root-cause catalog is empty, dashboard may show `Sin causa raíz registrada`.
- [ ] This is acceptable for MVP unless backend provides real root-cause data.

---

## 9. Incident List and Detail

General checks:

- [ ] List loads real backend incidents.
- [ ] Filters work by status.
- [ ] Filters work by area.
- [ ] Filters work by priority.
- [ ] Empty state appears when filters return no results.
- [ ] Detail shows title, description, area, type, priority, status, shift and location.
- [ ] Detail shows assigned technician when available.
- [ ] Detail does not break if history or files are empty.
- [ ] Closed incident shows solution when available.
- [ ] Closed incident shows resolution time when available.

---

## 10. Dashboard / Reports

- [ ] Dashboard loads for supervisor.
- [ ] Dashboard loads for technician.
- [ ] Dashboard loads for manager.
- [ ] Metrics are scoped by role where frontend filtering applies.
- [ ] Weekly manager summary renders for manager.
- [ ] Reports route loads for manager.
- [ ] Loading, error and empty states are handled.
- [ ] No UI breaks if API returns empty arrays.

---

## 11. DevTools Network

During a full demo flow, expected requests include:

```txt
POST  /api/backend/auth/login
GET   /api/backend/auth/me
POST  /api/backend/auth/logout
GET   /api/backend/reportes
POST  /api/backend/reportes
GET   /api/backend/reportes/<id>
GET   /api/backend/usuarios/tecnicos
PATCH /api/backend/reportes/<id>/asignar
PATCH /api/backend/reportes/<id>/resolver
GET   /api/backend/tipos-incidente
GET   /api/backend/causas-raiz
```

Validate:

- [ ] No CORS errors.
- [ ] No unexpected `500` errors.
- [ ] `401/403` appear only when expected.
- [ ] Authenticated requests include cookies.
- [ ] Browser does not call Render directly.
- [ ] No tokens are sent through Authorization header.

---

## 12. Responsive QA

Test widths:

- [ ] 360px.
- [ ] 430px.
- [ ] 768px.
- [ ] 1280px.
- [ ] 1440px.

Expected:

- [ ] No horizontal overflow.
- [ ] Forms are usable on mobile.
- [ ] Buttons are easy to tap.
- [ ] Cards keep readable hierarchy.
- [ ] Desktop sidebar appears only at desktop breakpoint.
- [ ] Mobile/tablet drawer replaces sidebar.

---

## Production Smoke Test

After deploy to production:

- [ ] Production URL loads.
- [ ] Desktop login works.
- [ ] Mobile login works.
- [ ] Cookies are set correctly.
- [ ] Operator can create incident.
- [ ] Supervisor can assign technician.
- [ ] Technician can resolve assigned incident.
- [ ] Manager can review weekly metrics.
- [ ] Data persists after reload.
- [ ] No development/sprint-only text is visible.
- [ ] No critical Network errors.

---

## Approval Criteria

The frontend QA is approved when:

- [ ] Operator → Supervisor → Technician → Manager flow works end to end.
- [ ] Role redirects are correct.
- [ ] Role navigation is correct on desktop and mobile.
- [ ] Private routes are protected.
- [ ] Operational actions respect current MVP permissions.
- [ ] Alerts work for supervisor and technician.
- [ ] Resolution time works when backend provides data.
- [ ] Manager dashboard provides useful weekly metrics.
- [ ] No token-based frontend auth remains.
- [ ] The MVP can be demonstrated end to end in production.
