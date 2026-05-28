# OpsCore — Resources

## Main Links

### Repository

```txt
https://github.com/No-Country-simulation/S04-26-Equipo-19-Web-App-Development
```

### Backend API

```txt
https://s04-26-equipo-19-web-app-development.onrender.com/api
```

### Frontend Deployment

```txt
https://s04-26-equipo-19-web-app-developmen.vercel.app/
```

---

## Internal Documentation

Repository documentation is available under:

```txt
Docs/
```

Recommended documents:

```txt
Docs/api-contract.md
Docs/auth-contract.md
Docs/demo-script.md
Docs/frontend-local-setup.md
Docs/frontend-qa-checklist.md
Docs/frontend-status.md
Docs/MVP-STATUS.md
Docs/resources.md
```

---

## Environment Variables

### Frontend / Vercel

Production and Preview environments must include:

```env
NEXT_PUBLIC_API_URL=/api/backend
BACKEND_API_URL=https://s04-26-equipo-19-web-app-development.onrender.com/api
```

Important:

```txt
NEXT_PUBLIC_API_URL must point to the internal Next.js proxy.
```

Correct:

```env
NEXT_PUBLIC_API_URL=/api/backend
```

Wrong:

```env
NEXT_PUBLIC_API_URL=https://s04-26-equipo-19-web-app-development.onrender.com/api
```

---

## Production API Flow

```txt
Browser
→ Vercel frontend domain
→ /api/backend/*
→ Next.js Route Handler
→ Render Django REST API
```

Proxy route:

```txt
frontend/src/app/api/backend/[...path]/route.js
```

Expected browser-facing requests:

```txt
POST /api/backend/auth/login
GET  /api/backend/auth/me
GET  /api/backend/reportes
GET  /api/backend/usuarios/tecnicos
```

The browser should not call Render directly in production.

---

## Test Accounts

Use team-provided credentials only.

Do not publish real passwords in public documentation.

| Role | Email | Password | Notes |
| --- | --- | --- | --- |
| operator | Ask team/backend | `***` | Can create incidents |
| supervisor | Ask team/backend | `***` | Can assign technicians |
| technician | Ask team/backend | `***` | Resolves assigned incidents |
| manager | Ask team/backend | `***` | Reviews dashboard and reports |
| admin | Optional / ask team | `***` | Broad access if available |

---

## Main Browser-Facing API Endpoints

### Authentication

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

Use `/api/backend/usuarios/tecnicos` for the assignment selector. Do not use the generic users endpoint for technician selection.

---

## Useful Frontend Commands

Run from:

```txt
frontend/
```

Install dependencies:

```bash
npm install
```

Start development server:

```bash
npm run dev
```

Validate production build:

```bash
npm run build
```

Run lint if available:

```bash
npm run lint
```

---

## Useful Git Flow

### Start from develop

```bash
git checkout develop
git pull origin develop
```

### Create a branch

```bash
git checkout -b feature/example-branch
```

### Push branch

```bash
git push origin feature/example-branch
```

### Update main from develop

```bash
git checkout main
git pull origin main
git merge develop
git push origin main
```

If conflicts appear, stop before pushing to `main`.

---

## QA Quick Flow

Use this flow for fast validation before demo or after production deploy.

### Operator

```txt
Login as operator
→ Redirects to /incidents/new
→ Create incident
→ Confirm incident is persisted
→ Logout
```

### Supervisor

```txt
Login as supervisor
→ Redirects to /incidents
→ Review internal alert
→ Open incident detail
→ Assign technician
→ Confirm assignment persists
→ Logout
```

### Technician

```txt
Login as technician
→ Redirects to /incidents
→ Review assignment alert
→ Open assigned incident
→ Resolve incident
→ Confirm closed state persists
→ Logout
```

### Manager

```txt
Login as manager
→ Redirects to /dashboard
→ Review weekly summary
→ Review incident traceability
→ Open reports
→ Logout
```

---

## Browser Checks

Use Chrome DevTools.

### Network

Confirm:

```txt
POST  /api/backend/auth/login                  → 200
GET   /api/backend/auth/me                     → 200 after login
GET   /api/backend/reportes                    → 200
POST  /api/backend/reportes                    → 200 or 201
GET   /api/backend/usuarios/tecnicos           → 200
PATCH /api/backend/reportes/<id>/asignar       → 200 if role is allowed
PATCH /api/backend/reportes/<id>/resolver      → 200 if role is allowed
```

Validate:

- No CORS errors.
- No unexpected `500` errors.
- Browser requests use `/api/backend/*`.
- Browser does not call Render directly.

### Application / Storage

Confirm:

- No `access` token in localStorage.
- No `refresh` token in localStorage.
- No JWTs in localStorage.
- Any cached user data is non-sensitive only.
- Cookies exist after login.
- Cookies are HttpOnly.

---

## Responsive Checks

Validate:

- Mobile login.
- Desktop login.
- Password show/hide toggle.
- Mobile/tablet hamburger navigation.
- Desktop sidebar navigation.
- No horizontal overflow.
- Navbar brand remains readable.
- Favicon appears in browser tab.

---

## Demo Preparation Checklist

- [ ] Confirm Vercel Production URL.
- [ ] Confirm Render backend is awake.
- [ ] Confirm production environment variables.
- [ ] Confirm test credentials privately.
- [ ] Confirm at least one active technician exists.
- [ ] Confirm operator can create an incident.
- [ ] Confirm supervisor can assign technician.
- [ ] Confirm technician can resolve incident.
- [ ] Confirm manager dashboard loads.
- [ ] Confirm reports route loads for manager.
- [ ] Confirm internal alerts show for supervisor/technician when applicable.
- [ ] Confirm resolution time appears when backend provides timing data.
- [ ] Confirm browser requests use `/api/backend/*`.
- [ ] Confirm no visible CORS errors.
- [ ] Confirm no passwords are shown during demo.

---

## Security Notes

- Do not commit real passwords.
- Do not publish test credentials in public repositories.
- Keep production environment variables in Vercel, not in source code.
- Keep backend secrets out of frontend code.
- Treat role-based frontend guards as UX protection; backend must enforce real authorization.
