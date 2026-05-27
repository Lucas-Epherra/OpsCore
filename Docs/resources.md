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

The following documents are available in the repository under the `Docs/` folder:

```txt
Docs/frontend-qa-checklist.md
Docs/frontend-status.md
Docs/demo-script.md
Docs/api-contract.md
Docs/auth-contract.md
Docs/frontend-local-setup.md
Docs/MVP-STATUS.md
Docs/resources.md
```

---

## Environment Variables

### Frontend / Vercel

Production and Preview environments in Vercel must include:

```env
NEXT_PUBLIC_API_URL=/api/backend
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

The browser must communicate with the same-origin Next.js proxy.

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

Expected Network examples:

```txt
POST /api/backend/auth/login
GET  /api/backend/auth/me
GET  /api/backend/reportes
GET  /api/backend/usuarios/tecnicos
```

The browser should not call Render directly.

---

## Test Accounts

Add confirmed test accounts here.

Do not publish real passwords in public documentation.

| Role | Email | Password | Notes |
| --- | --- | --- | --- |
| operator | carlos@gmail.com | `1234@asdf` | Can create incidents |
| supervisor | esteban@gmail.com | `samballon94@` | Can assign technicians and view reports |
| technician | tecnico@gmail.com | `agarrelapala1@` | Resolves assigned incidents |
| manager | lapolentavanza@gmail.com | `chorizo1@` | Can assign technicians and view reports |

---

## Main Browser-Facing API Endpoints

### Authentication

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

---

## Useful Frontend Commands

Run from the `frontend/` folder.

```bash
npm install
npm run dev
npm run build
npm run lint
```

---

## Useful Git Flow

### Start a new branch

```bash
git checkout develop
git pull origin develop
git checkout -b feature/example-branch
```

### Push branch

```bash
git push origin feature/example-branch
```

### Merge develop to main

```bash
git checkout main
git pull origin main
git merge develop
git push origin main
```

---

## QA Quick Flow

Use this flow for a fast validation before demo:

```txt
Login as operator
→ Create incident
→ Confirm incident appears in list
→ Open incident detail
→ Logout

Login as supervisor
→ Assign technician
→ Confirm status changes to in progress
→ Reload and confirm assignment persists
→ Logout

Login as technician
→ Resolve incident
→ Confirm incident is closed/resolved
→ Reload and confirm resolution persists
→ Logout

Login as manager or supervisor
→ Open dashboard
→ Open reports
→ Review traceability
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

### Application → Storage

Confirm:

- No `access` token in `localStorage`.
- No `refresh` token in `localStorage`.
- Session data cached in frontend storage is non-sensitive only.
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
- Navbar brand visible and not breaking layout.
- Favicon visible in browser tab.

---

## Demo Preparation Checklist

- [ ] Confirm Vercel Production URL.
- [ ] Confirm Render backend is awake.
- [ ] Confirm production environment variables.
- [ ] Confirm test credentials.
- [ ] Confirm at least one active technician exists.
- [ ] Confirm operator can create an incident.
- [ ] Confirm supervisor can assign technician.
- [ ] Confirm technician can resolve incident.
- [ ] Confirm dashboard loads.
- [ ] Confirm reports load.
- [ ] Confirm there are no visible CORS errors.
- [ ] Confirm browser requests use `/api/backend/*`.
- [ ] Confirm no passwords are shown during demo.
