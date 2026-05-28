# OpsCore — Frontend Local Setup

## Purpose

This guide explains how to run the OpsCore frontend locally using the real Django REST Framework backend deployed on Render through the internal Next.js proxy.

OpsCore uses **Next.js App Router**. Do not open an `index.html` file with Live Server. Run the app with the Next.js dev server.

---

## Requirements

Install:

- Node.js
- npm
- Git

Check versions:

```bash
node -v
npm -v
git --version
```

---

## Clone and Select Branch

```bash
git clone https://github.com/No-Country-simulation/S04-26-Equipo-19-Web-App-Development.git
cd S04-26-Equipo-19-Web-App-Development
```

For integration work:

```bash
git checkout develop
git pull origin develop
```

For production parity:

```bash
git checkout main
git pull origin main
```

---

## Install Frontend Dependencies

```bash
cd frontend
npm install
```

All Node commands must run from `frontend/`.

---

## Environment Variables

Create or review:

```txt
frontend/.env.local
```

Expected content:

```env
NEXT_PUBLIC_API_URL=/api/backend
BACKEND_API_URL=https://s04-26-equipo-19-web-app-development.onrender.com/api
```

Important:

```env
NEXT_PUBLIC_API_URL=/api/backend
```

Do not point the browser directly to Render:

```env
NEXT_PUBLIC_API_URL=https://s04-26-equipo-19-web-app-development.onrender.com/api
```

The proxy is implemented at:

```txt
frontend/src/app/api/backend/[...path]/route.js
```

---

## Run Locally

```bash
npm run dev
```

Open:

```txt
http://localhost:3000
```

---

## Build Check

Before opening a PR or reporting completion:

```bash
npm run build
```

---

## Main Routes

| Route | Access |
| --- | --- |
| `/` | Login / access screen |
| `/dashboard` | Supervisor, technician, manager, admin |
| `/incidents` | Supervisor, technician, manager, admin |
| `/incidents/new` | Operator, admin |
| `/incidents/[id]` | Supervisor, technician, manager, admin |
| `/reports` | Manager, admin |

Private routes require a valid backend session.

---

## Role-Based Redirects

After login:

| Role | Redirect |
| --- | --- |
| operador | `/incidents/new` |
| supervisor | `/incidents` |
| tecnico | `/incidents` |
| manager | `/dashboard` |
| admin | `/dashboard` |

---

## Local Authentication Flow

Authentication uses backend-managed HttpOnly cookies through the Next.js proxy.

Browser-facing endpoints:

```txt
POST /api/backend/auth/login
GET  /api/backend/auth/me
POST /api/backend/auth/logout
```

The proxy forwards to Render:

```txt
POST /api/auth/login/
GET  /api/auth/me/
POST /api/auth/logout/
```

Frontend rules:

- Use `credentials: "include"`.
- Do not store access tokens in `localStorage`.
- Do not store refresh tokens in `localStorage`.
- Do not send `Authorization: Bearer`.
- Only cache non-sensitive user data for UI rendering.

---

## Local QA Flow

### Operator

1. Login as operator.
2. Confirm redirect to `/incidents/new`.
3. Create an incident.
4. Confirm the report persists.

Expected:

- Operator only sees the incident creation flow.
- Operator does not access dashboard, incident list, detail, or reports.

### Supervisor

1. Login as supervisor.
2. Confirm redirect to `/incidents`.
3. Review internal alert for open incidents.
4. Open an incident detail.
5. Assign a technician.

Expected:

- Supervisor sees dashboard and incident list/detail.
- Supervisor can assign technicians.
- Supervisor cannot create or resolve incidents.

### Technician

1. Login as technician.
2. Confirm redirect to `/incidents`.
3. Review assignment alerts.
4. Open an assigned incident.
5. Register the solution.
6. Resolve/close the incident.

Expected:

- Technician sees assigned incidents.
- Technician can resolve assigned incidents.
- Technician cannot create incidents or access reports.

### Manager

1. Login as manager.
2. Confirm redirect to `/dashboard`.
3. Review weekly summary and resolution metrics.
4. Review incidents in read-only mode.
5. Open `/reports` if needed.

Expected:

- Manager sees dashboard, incidents, detail, and reports.
- Manager does not create, assign, or resolve incidents.
- Root cause may show as “Sin causa raíz registrada” if backend has no catalog data.

---

## Integrated Browser-Facing Endpoints

```txt
GET    /api/backend/reportes
POST   /api/backend/reportes
GET    /api/backend/reportes/<id>
PATCH  /api/backend/reportes/<id>/asignar
PATCH  /api/backend/reportes/<id>/resolver
GET    /api/backend/areas
GET    /api/backend/tipos-incidente
GET    /api/backend/causas-raiz
GET    /api/backend/usuarios/tecnicos
```

Use `/api/backend/usuarios/tecnicos` for assignment. Do not use `/api/backend/usuarios` for the technician selector.

---

## Important Frontend Paths

```txt
frontend/src/app
frontend/src/app/api/backend/[...path]/route.js
frontend/src/components
frontend/src/components/auth
frontend/src/components/incidents
frontend/src/components/layout
frontend/src/components/reports
frontend/src/hooks
frontend/src/lib
```

Key files:

```txt
frontend/src/lib/api.js
frontend/src/lib/authApi.js
frontend/src/lib/authStorage.js
frontend/src/lib/rolePermissions.js
frontend/src/hooks/useAuthSession.js
```

---

## DevTools Validation

Open Chrome DevTools during testing.

### Network

Expected examples:

```txt
POST  /api/backend/auth/login              200
GET   /api/backend/auth/me                 200
GET   /api/backend/reportes                200
POST  /api/backend/reportes                200/201
GET   /api/backend/usuarios/tecnicos       200
PATCH /api/backend/reportes/<id>/asignar   200
PATCH /api/backend/reportes/<id>/resolver  200
```

The browser should not call:

```txt
https://s04-26-equipo-19-web-app-development.onrender.com/api
```

### Application

Check:

- No `access` token in localStorage.
- No `refresh` token in localStorage.
- No JWTs in localStorage.
- Session cookies exist after login.
- Session cookies are HttpOnly.

---

## Responsive Checks

Validate:

- Mobile: sidebar hidden.
- Tablet: sidebar hidden.
- Desktop: sidebar visible.
- Mobile/tablet: hamburger menu visible.
- Drawer shows user, role, allowed navigation, and logout.
- No horizontal overflow.

---

## Quick Commands

```bash
git checkout develop
git pull origin develop
cd frontend
npm install
npm run dev
```

Build:

```bash
npm run build
```
